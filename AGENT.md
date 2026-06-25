# AGENTS.md

# Scaloo Frontend — Agent & Contributor Guide

This document tells any agent, AI assistant, or new contributor exactly how to
work inside this codebase. Read it fully before touching a file.

---

## Project identity

**Name:** scaloo-talent
**Runtime:** Bun
**Framework:** TanStack Start (Vite + React 19)
**Language:** TypeScript 5.7 — strict mode, no `any`
**Styling:** TailwindCSS 4.1 + shadcn/ui (palette overrides applied — see `DESIGN.md`)
**Router:** TanStack Router (file-based, `routeTree.gen.ts` is generated — never edit manually)
**Data fetching:** TanStack Query
**Forms:** TanStack Form
**Tables:** TanStack Table
**Validation:** Zod
**Icons:** lucide-react
**Git hooks:** Husky + lint-staged (runs Prettier + ESLint on every commit — cannot be skipped)

---

## References

Already done in the Routing, Forms, and Tables sections which say things like "use createFileRoute" and "route loaders handle data that must exist before render." FOUNDATION.md is where those rules are explained mechanically with full API shapes.

"See FOUNDATION.md → Routing for the full createFileRoute API and loader pattern."

---

## Non-negotiable rules

These are hard rules. Breaking any of them is a bug, not a style preference.

### TypeScript

- Strict mode is on. `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes` — all on.
- Never use `as any`. If you need to narrow a type, use a type guard or Zod parse.
- Never use `// @ts-ignore` or `// @ts-expect-error` without a comment explaining exactly why, and only if there is genuinely no better option.
- All API response shapes are typed. If an endpoint isn't typed yet, add the type before using the response — do not spread an untyped object into state.
- Use `satisfies` over `as` when asserting that an object conforms to a type.

### File and folder naming

Every file and folder in `src/` follows exactly one of these three conventions.
No exceptions. No mixing.

```
kebab-case            → all folders and component/page files
                        src/components/layout/page-shell.tsx
                        src/components/modals/remove-from-campaign.tsx
                        src/components/tables/campaigns/campaign-table.tsx
                        src/components/shared/action-pill.tsx
                        src/routes/campaigns/$id.tsx

camelCase             → hooks and utility/lib files only
                        src/hooks/useAuth.ts
                        src/hooks/useActionPill.ts
                        src/hooks/useTableState.ts
                        src/lib/utils.ts
                        src/lib/formatNgn.ts

SCREAMING_SNAKE_CASE  → constant files only
                        src/constants/ROUTES.ts
                        src/constants/QUERY_KEYS.ts
                        src/constants/STATUS_LABELS.ts
```

The exported React component inside a kebab-case file is still named in PascalCase.
The file name and the function name do not need to match casing — they follow their
own convention:

```typescript
// file: src/components/shared/metric-tile.tsx
export default function MetricTile(props: MetricTileProps) { ... }

// file: src/components/modals/remove-from-campaign.tsx
export default function RemoveFromCampaignModal(props: RemoveFromCampaignModalProps) { ... }
```

### Path aliases and imports

`tsconfig.json` and `vite.config.ts` are both configured with a `#/` alias mapping
to `./src/`. All imports use this alias. Relative paths going more than one level
up are forbidden.

```typescript
// ✅ Correct — alias from anywhere
import { cn } from '#/lib/utils'
import MetricTile from '#/components/shared/metric-tile'
import { useAuth } from '#/hooks/useAuth'
import { ROUTES } from '#/constants/ROUTES'
import { QUERY_KEYS } from '#/constants/QUERY_KEYS'

// ✅ Correct — same-directory sibling only
import { campaignColumns } from './columns'

// ✗ Forbidden — going up more than one level
import { cn } from '../../lib/utils'
import MetricTile from '../../../components/shared/metric-tile'
```

Import order (enforced by ESLint — do not manually reorder):

1. React
2. Third-party packages
3. `#/` alias imports
4. `./` same-directory siblings

No barrel `index.ts` files anywhere. Import directly from the file that defines
the thing you need.

### Components

- One default export per file — the component.
- Named exports are only for types and constants defined in the same file.
- Props interfaces are defined in the same file, directly above the component function.
- Never: `export default () => { ... }` — always name the function.
- All components are function components. No class components. No `React.FC`.

### State management

- TanStack Query for all server state. Never use `useState` to hold API responses.
- `useState` and `useReducer` only for local UI state (open/closed, active tab, etc.).
- No global state store — no Zustand, Redux, or Context for server data.
- Query keys live in `src/constants/QUERY_KEYS.ts` and are never written inline.

### Styling

- Tailwind utility classes only. No inline `style={{}}` except where a value is
  genuinely dynamic and cannot be a Tailwind class.
- No CSS files other than `src/styles.css`. All custom variables and base resets live there.
- Use `cn()` from `#/lib/utils` for conditional class merging. Never `+` or template literals.
- No hardcoded hex values in component files. Always use CSS variables from `styles.css`.
- Do not add Tailwind plugins or custom utilities without updating `DESIGN.md`.

### Routing

- All routes live in `src/routes/`. Filename = URL segment, kebab-case.
- `routeTree.gen.ts` is auto-generated. Never edit it.
- Route loaders handle data that must exist before the page renders.
  Deferrable data belongs in component-level `useQuery` calls.
- Route files export only the `Route` created with `createFileRoute`.

### Forms

- All forms use `@tanstack/react-form`.
- All schemas are Zod. Schema lives in the same file as the form component.
- No uncontrolled inputs except file inputs.

### Tables

- All tables use `@tanstack/react-table` with `useReactTable`.
- Column definitions live in `columns.tsx` co-located with the table component.
- Pagination, sorting, and column visibility state live in the table instance.

---

## Feedback patterns — the most important UX rule in this codebase

**Toasts are for errors and alerts only. They are never used to confirm that a
user action succeeded.**

When a user does something and it works, the confirmation appears exactly where
they are looking — inline, adjacent to the thing they just acted on. This is the
`ActionPill` pattern.

### When to use what

| Situation                                                   | Pattern                                                                           |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Action succeeded (save, approve, create, update)            | `ActionPill` — inline, auto-dismisses after 3s                                    |
| State changed visually (badge updates, row updates)         | The state change is the confirmation — no additional feedback unless disorienting |
| Destructive completed (deleted, forfeited)                  | Row/element disappears or badge changes — no pill needed                          |
| API error (any failed mutation)                             | Toast — bottom-right, persistent until dismissed                                  |
| Session expired (401)                                       | Toast — persistent, includes "Sign in again" link                                 |
| System alert requiring action (budget critical, supply gap) | Toast — persistent, includes action link                                          |
| Background real-time event (WebSocket data arrives)         | No notification unless user action is required                                    |

### ActionPill — spec

An `ActionPill` is a small pill-shaped label that renders adjacent to the element
that triggered it. It confirms what just happened exactly where the user is looking,
then fades out automatically.

```
Component:    src/components/shared/action-pill.tsx
Hook:         src/hooks/useActionPill.ts

Visual spec:
  Shape:      pill (border-radius: 9999px)
  Height:     24px
  Padding:    px-2.5, gap-1.5
  Font:       12px, font-medium (label-sm)
  Border:     1px solid (variant-dependent)
  Shadow:     none

Variants:
  success   bg rgba(1,149,126,0.10)   border rgba(1,149,126,0.30)   text #01957E   icon CheckCircle2
  pending   bg rgba(234,179,8,0.10)   border rgba(234,179,8,0.30)   text #B45309   icon Clock
  info      bg rgba(85,123,107,0.10)  border rgba(85,123,107,0.25)  text #557B6B   icon Info

Left icon:  14px Lucide icon (variant-dependent, listed above)
Right X:    optional dismiss button, 12px, --text-muted, hover #DC2626

Lifecycle:
  Enter:    opacity 0 → 1, 100ms ease
  Hold:     3000ms
  Exit:     opacity 1 → 0, 200ms ease, then unmounted
  Manual:   clicking X dismisses immediately

Stacking rule: only one pill per parent element at a time.
  If a new action fires before the previous pill has dismissed,
  the previous pill exits immediately and the new one enters.
```

**Positioning by context:**

```
After a Save button:         pill renders immediately below or to the right of the button
After a table row action:    pill renders in the row's action column, icons temporarily replaced
                             icons restore when pill dismisses
After a modal confirm:       modal closes; pill renders on the affected row/element in the parent page
After a form field save:     pill renders adjacent to the field's Save/Update control
```

### Toast — spec (errors and alerts only)

```
Component:    shadcn Toast (via useToast hook)
Position:     bottom-right
Width:        360px
z-index:      50

Variants:
  error     left border 4px solid #DC2626    icon XCircle #DC2626
  warning   left border 4px solid #B45309    icon AlertTriangle #B45309
  info      left border 4px solid #557B6B    icon Info #557B6B

Duration:
  error / warning:  persistent — user must dismiss
  info:             8000ms auto-dismiss

Never use a "success" variant toast. Successes are ActionPills.
```

---

## Git workflow — Husky + lint-staged

Husky is configured to run lint-staged on every `git commit`. You cannot commit
without passing all checks.

**What lint-staged runs:**

```
*.{ts,tsx}     prettier --write, eslint --fix
*.{css}        prettier --write
*.{json,md}    prettier --write
```

If ESLint finds an error that `--fix` cannot resolve, the commit is blocked.
Fix the error, `git add` the fix, then commit again.

**Never use `git commit --no-verify`.** If hooks are failing on valid code, the
config needs fixing — not bypassing.

**Commit message convention:** lowercase, imperative present tense, no trailing period.

```
# Correct
add campaign creation step 3
fix sidebar collapse tooltip z-index
update metric tile delta colour on negative values
remove toast from approve payout mutation

# Wrong
Added the campaign creation step
Fixed: sidebar tooltip
Update metric tiles.
```

---

## Directory layout

```
src/
  components/
    ui/              ← shadcn primitives (generated — never edit directly)
    layout/          ← page-shell.tsx, sidebar.tsx, topbar.tsx, breadcrumb-bar.tsx
    tables/          ← data-table.tsx, table-pagination.tsx, column-visibility-toggle.tsx
    modals/          ← one file per modal, kebab-case names
    forms/           ← form-field.tsx, tag-input.tsx, character-counter.tsx
    charts/          ← bar-chart-card.tsx, line-chart-card.tsx
    shared/          ← metric-tile.tsx, status-badge.tsx, empty-state.tsx,
                        loading-skeleton.tsx, action-pill.tsx, role-guard.tsx,
                        page-title.tsx
  constants/
    ROUTES.ts        ← all route path strings
    QUERY_KEYS.ts    ← all TanStack Query key factories
    STATUS_LABELS.ts ← human-readable labels for all status enums
  data/              ← mock/static data (used until INTEGRATE tasks complete)
  hooks/
    useAuth.ts
    useActionPill.ts
    useCurrentUser.ts
    useTableState.ts
  integrations/
    api.ts           ← typed API client
    queries.ts       ← all useQuery wrappers
    mutations.ts     ← all useMutation wrappers
  lib/
    utils.ts         ← cn(), formatNgn(), formatDate(), truncate(), exportToCsv()
  routes/            ← TanStack Router file-based routes (kebab-case)
  styles.css         ← CSS variable overrides + global base styles
```

---

## shadcn/ui palette override

shadcn ships with its own CSS variable set (`--primary`, `--background`, `--ring`,
etc.). In `src/styles.css` these variables are overridden to use the Scaloo palette.

**The override is done once, in `styles.css`. No component file ever references
a hex value directly.**

When a new shadcn component is added via `bunx shadcn add {component}`, it uses
shadcn's variable names (`bg-primary`, `text-foreground`, etc.). Because `styles.css`
overrides the values those names point to, all new components automatically inherit
the correct palette without modification.

Do not rename the shadcn token slots (e.g. do not change `--primary` to
`--brand-teal` at the shadcn usage level). Override the values, not the names.

---

## Query key conventions

All query keys are defined in `src/constants/QUERY_KEYS.ts` as factory functions.
Never write a query key array inline at a call site.

```typescript
// src/constants/QUERY_KEYS.ts
export const QUERY_KEYS = {
  brands: {
    all: () => ['brands'] as const,
    list: (filter?: BrandFilter) => ['brands', filter] as const,
    detail: (id: string) => ['brands', id] as const,
  },
  campaigns: {
    all: () => ['campaigns'] as const,
    detail: (id: string) => ['campaigns', id] as const,
    cycles: (campaignId: string) =>
      ['campaigns', campaignId, 'cycles'] as const,
    cycle: (campaignId: string, cycleId: string) =>
      ['campaigns', campaignId, 'cycles', cycleId] as const,
  },
  talent: {
    me: () => ['talent', 'me'] as const,
    cycles: () => ['talent', 'me', 'cycles'] as const,
    cycle: (id: string) => ['talent', 'me', 'cycles', id] as const,
  },
}
```

After mutations, invalidate with:

```typescript
queryClient.invalidateQueries({
  queryKey: QUERY_KEYS.campaigns.detail(campaignId),
})
```

---

## API client conventions

All API calls go through `src/integrations/api.ts`:

```typescript
// Pattern: api.resource.action(params)
api.brands.list(filter)
api.brands.get(id)
api.brands.create(input)
api.campaigns.cycles.create(campaignId, input)
```

Every function returns a typed response or throws `ApiError`. Callers never check
`response.ok` — the client handles it.

```typescript
class ApiError extends Error {
  status: number // HTTP status code
  message: string // server message
  field?: string // field name if field-level validation failed
}
```

In query functions: let `ApiError` propagate. TanStack Query catches it.
In mutation `onError`: catch `ApiError`. If `status >= 500` or `status === 0`, show
a toast. If `status === 422` with a `field`, show a field-level form error. Never
show a success toast in `onSuccess` — trigger an `ActionPill` instead.

---

## Adding a new page

1. Create `src/routes/{kebab-segment}.tsx`
2. Export a `Route` via `createFileRoute('/{segment}')`
3. Default export is a PascalCase function component that renders inside `PageShell`
4. Data needed before render: add `loader`, use `queryClient.ensureQueryData`
5. Run `bun dev` — `routeTree.gen.ts` regenerates
6. Add path to `src/constants/ROUTES.ts`
7. See FOUNDATION.md → Routing for the full createFileRoute API and loader pattern

Navigate with typed helpers only:

```typescript
import { useNavigate } from '@tanstack/react-router'
navigate({ to: '/campaigns/$id', params: { id: campaign.id } })
```

---

## Adding a new modal

1. `src/components/modals/{action-name}.tsx` (kebab-case)
2. Props: `open: boolean`, `onClose: () => void`, plus whatever data the modal needs
3. Base: shadcn `Dialog`
4. Destructive: backdrop close disabled — Cancel or Confirm buttons only
5. Non-destructive: ESC + backdrop closes (shadcn default)
6. Modal owns no server state — it calls mutations via hook or props
7. On successful confirm: call `onClose()`. The parent component is responsible for
   showing the `ActionPill` on the affected element. The modal itself shows no
   success state unless the flow is multi-step.

---

## Adding a new data table

1. Create `src/components/tables/{resource-name}/` (kebab-case folder)
2. `columns.tsx` — `ColumnDef<RowType>[]` definitions
3. `{resource-name}-table.tsx` — renders `DataTable` with those columns
4. Use `DataTable` from `src/components/tables/data-table.tsx`
5. Column visibility, pagination, sorting: table instance state only
6. CSV: `exportToCsv(rows, filename)` from `#/lib/utils`

---

## Environment variables

```
VITE_API_BASE_URL   ← backend base URL, no trailing slash
```

Accessed via `import.meta.env.VITE_*`. Never `process.env`.

---

## Running the project

```bash
bun install          # install dependencies
bun dev              # dev server on :3000
bun build            # production build
bun preview          # preview production build
bun test             # vitest
bun lint             # eslint
bun format           # prettier --write .
bun check            # prettier --check . && eslint --fix
```

---

## What agents must not do

- Do not install packages without stating the reason and the exact `bun add` command.
- Do not modify `routeTree.gen.ts`.
- Do not modify `bun.lock` manually.
- Do not add a global state store.
- Do not use `fetch()` directly in components — use `#/integrations/api`.
- Do not use `React.FC`.
- Do not skip `cn()` — never concatenate Tailwind strings with `+` or template literals.
- Do not use toasts for action confirmations — that is `ActionPill`'s job.
- Do not bypass Husky with `--no-verify`.
- Do not use PascalCase for file or folder names — components are kebab-case files.
- Do not use relative imports that go more than one directory level up — use `#/`.
- Do not hardcode hex values in component files — use CSS variables.
- Do not write query key arrays inline — import from `QUERY_KEYS`.
- Do not use createServerFn. Scaloo is SPA Mode. See FOUNDATION.md → Decisions.
