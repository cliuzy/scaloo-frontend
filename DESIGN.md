# DESIGN.md

# Scaloo Frontend — Design System Reference

This document is the single source of truth for all visual decisions.
Every colour, spacing value, typography rule, and component behaviour described
here is intentional. Do not deviate without updating this file first.

---

## Design philosophy

**Semi-flat.** Surfaces are clean and free of gradients and heavy shadows. Depth
is communicated through border, background tone differences, and a single soft
shadow level. Nothing is skeuomorphic. Nothing is completely flat either — interactive
elements have a clear resting state that looks tangible without being heavy.

**Enterprise SaaS.** The interface is for professionals making operational decisions
with real money involved. It respects the user's time. Information density is high
but controlled. Whitespace is deliberate, not decorative. Nothing is cute. Nothing
is distracting.

**Consistent, not uniform.** The same component always looks the same. But a
destructive action, a positive metric, and a pending state each communicate their
meaning through colour and weight before the user reads the label.

**Inline-first feedback.** When a user takes an action, the confirmation appears
exactly where they are looking — adjacent to the element they just acted on. Toasts
are reserved for errors and system alerts, not for confirming successful user actions.
See the **ActionPill** section.

---

## Colour palette

Six brand colours. Every other colour in the system is derived from them or from
Tailwind's neutral scale. No other colours are permitted.

| Name       | Hex       | Usage                                                                     |
| ---------- | --------- | ------------------------------------------------------------------------- |
| Teal       | `#557B6B` | Primary actions, active nav, focus rings, primary buttons, approved state |
| Black      | `#000000` | Headings, high-emphasis text                                              |
| White      | `#FFFFFF` | Page background, card background, modal background                        |
| Emerald    | `#01957E` | Success states, active status badges, positive metrics, paid state        |
| Near-black | `#060606` | Sidebar background, default body text                                     |
| Sage       | `#D7F5A0` | Positive delta backgrounds, breakout badge background accent              |

---

## CSS variables — `src/styles.css`

This block overrides shadcn's default variable set and defines all custom tokens.
Define in `:root`. If dark mode is added later, override in `.dark`.

**The entire palette flows from here. No component file ever references a hex value.**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  /* ── Brand ─────────────────────────────────────────────────── */
  --brand-teal: #557b6b;
  --brand-emerald: #01957e;
  --brand-sage: #d7f5a0;
  --brand-black: #000000;
  --brand-near-black: #060606;

  /* ── Backgrounds ────────────────────────────────────────────── */
  --background: #ffffff;
  --surface: #ffffff;
  --surface-muted: #f7f7f7;
  --surface-raised: #f2f2f2;

  /* ── Sidebar ─────────────────────────────────────────────────── */
  --sidebar-bg: #060606;
  --sidebar-text: rgba(255, 255, 255, 0.7);
  --sidebar-text-active: #ffffff;
  --sidebar-item-hover-bg: rgba(255, 255, 255, 0.06);
  --sidebar-item-active-bg: rgba(85, 123, 107, 0.25);
  --sidebar-active-bar: #557b6b;

  /* ── Text ────────────────────────────────────────────────────── */
  --text: #060606;
  --text-muted: #6b7280;
  --text-disabled: #a0a0a0;
  --text-inverse: #ffffff;
  --text-heading: #000000;

  /* ── Border ──────────────────────────────────────────────────── */
  --border: #e5e7eb;
  --border-strong: #d1d5db;
  --border-focus: #557b6b;

  /* ── Status tokens ───────────────────────────────────────────── */

  /* active / paid */
  --status-active-bg: rgba(1, 149, 126, 0.1);
  --status-active-text: #01957e;
  --status-active-border: rgba(1, 149, 126, 0.3);

  /* pending / report_pending */
  --status-pending-bg: rgba(234, 179, 8, 0.1);
  --status-pending-text: #b45309;
  --status-pending-border: rgba(234, 179, 8, 0.3);

  /* draft */
  --status-draft-bg: rgba(107, 114, 128, 0.1);
  --status-draft-text: #4b5563;
  --status-draft-border: rgba(107, 114, 128, 0.25);

  /* paused */
  --status-paused-bg: rgba(99, 102, 241, 0.1);
  --status-paused-text: #4338ca;
  --status-paused-border: rgba(99, 102, 241, 0.25);

  /* closed */
  --status-closed-bg: rgba(6, 6, 6, 0.06);
  --status-closed-text: #374151;
  --status-closed-border: rgba(6, 6, 6, 0.15);

  /* failed / error */
  --status-failed-bg: rgba(239, 68, 68, 0.1);
  --status-failed-text: #dc2626;
  --status-failed-border: rgba(239, 68, 68, 0.25);

  /* forfeited */
  --status-forfeited-bg: rgba(156, 163, 175, 0.1);
  --status-forfeited-text: #6b7280;
  --status-forfeited-border: rgba(156, 163, 175, 0.2);

  /* approved */
  --status-approved-bg: rgba(85, 123, 107, 0.1);
  --status-approved-text: #557b6b;
  --status-approved-border: rgba(85, 123, 107, 0.25);

  /* paid */
  --status-paid-bg: rgba(1, 149, 126, 0.12);
  --status-paid-text: #01957e;
  --status-paid-border: rgba(1, 149, 126, 0.3);

  /* breakout */
  --status-breakout-bg: rgba(215, 245, 160, 0.4);
  --status-breakout-text: #3a6b2a;
  --status-breakout-border: rgba(85, 123, 107, 0.35);

  /* ── shadcn semantic aliases ─────────────────────────────────── */
  /* These override shadcn defaults so all components inherit the   */
  /* Scaloo palette without modification.                           */
  --background: #ffffff;
  --foreground: #060606;
  --card: #ffffff;
  --card-foreground: #060606;
  --popover: #ffffff;
  --popover-foreground: #060606;
  --primary: #557b6b;
  --primary-foreground: #ffffff;
  --secondary: #f2f2f2;
  --secondary-foreground: #060606;
  --muted: #f7f7f7;
  --muted-foreground: #6b7280;
  --accent: rgba(85, 123, 107, 0.1);
  --accent-foreground: #557b6b;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --border: #e5e7eb;
  --input: #e5e7eb;
  --ring: #557b6b;

  /* ── Radius ──────────────────────────────────────────────────── */
  --radius: 6px; /* shadcn base — used by generated components */
  --radius-sm: 4px; /* buttons */
  --radius-md: 6px; /* inputs, selects */
  --radius-lg: 8px; /* cards, modals */
  --radius-xl: 12px; /* large panels */
  --radius-full: 9999px;

  /* ── Shadow ──────────────────────────────────────────────────── */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 2px 6px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.1), 0 1px 4px rgba(0, 0, 0, 0.04);

  /* ── Typography ──────────────────────────────────────────────── */
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', ui-monospace, monospace;

  /* ── Transitions ─────────────────────────────────────────────── */
  --transition-fast: 100ms ease;
  --transition-base: 150ms ease;
  --transition-slow: 250ms ease;
}

/* Base resets */
*,
*::before,
*::after {
  box-sizing: border-box;
}
body {
  font-family: var(--font-sans);
  background-color: var(--background);
  color: var(--text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

---

## Typography

**Font:** Inter (Google Fonts). Monospace: JetBrains Mono for IDs, tokens, links.

| Token        | Size | Weight | Line height | Usage                                           |
| ------------ | ---- | ------ | ----------- | ----------------------------------------------- |
| `heading-xl` | 24px | 700    | 1.25        | Page headings, large modal titles               |
| `heading-lg` | 20px | 600    | 1.3         | Section headings, card titles, campaign names   |
| `heading-md` | 16px | 600    | 1.4         | Tab headings, subsection titles                 |
| `heading-sm` | 14px | 600    | 1.4         | Table column headers, form section labels       |
| `body-lg`    | 16px | 400    | 1.6         | Long-form body copy, descriptions               |
| `body-md`    | 14px | 400    | 1.5         | Default body, table cells, form inputs          |
| `body-sm`    | 13px | 400    | 1.5         | Helper text, secondary labels, timestamps       |
| `label-md`   | 13px | 500    | 1.4         | Form labels, badge text, nav labels             |
| `label-sm`   | 12px | 500    | 1.4         | Micro labels, column header text, pill text     |
| `caption`    | 11px | 400    | 1.4         | Character counters, footnotes, version tags     |
| `mono`       | 13px | 400    | 1.5         | Human IDs, campaign IDs, tracking links, tokens |

Rules:

- Never go below 11px.
- Headings: `--text-heading` (#000000) or `--text-inverse` on dark surfaces.
- Body text: `--text` (#060606).
- Secondary/helper: `--text-muted` (#6B7280).
- IDs and codes: always `--font-mono`.

---

## Spacing

Tailwind default scale — no custom overrides.

```
Page outer:           px-6 py-6 (desktop)    px-4 py-4 (mobile)
Card padding:         p-5
Modal padding:        p-6
Section gap:          gap-6
Metric tile gap:      gap-4
Form field gap:       gap-4 (between fields)  gap-1.5 (label to input)
Table cell:           px-4 py-3
Sidebar item:         px-3 py-2
```

---

## Button design

Semi-flat: solid fill, visible border, `--shadow-sm` at rest, shadow removed on press.
No gradients on any button variant.

**Border radius: 4px on all buttons** (`--radius-sm`).

### Variants

```
Primary
  bg #557B6B   text #FFFFFF   border 1px solid #557B6B
  hover: bg #4A6E5F
  active: bg #3F6254, shadow none
  disabled: opacity 50%, cursor not-allowed

Secondary
  bg #F2F2F2   text #060606   border 1px solid #D1D5DB
  hover: bg #E8E8E8
  active: bg #E0E0E0

Ghost
  bg transparent   text #557B6B   border 1px solid transparent
  hover: bg rgba(85,123,107,0.08), border rgba(85,123,107,0.20)
  active: bg rgba(85,123,107,0.14)

Destructive
  bg #DC2626   text #FFFFFF   border 1px solid #DC2626
  hover: bg #C02020

Outline
  bg transparent   text #060606   border 1px solid #D1D5DB
  hover: bg #F2F2F2
```

### Sizes

```
sm    height 32px   px-3   text 13px   font-medium
md    height 36px   px-4   text 14px   font-medium   ← default
lg    height 40px   px-5   text 15px   font-medium
```

### Loading state

Button content replaced by `Loader2` icon with `animate-spin`. All inputs in the
same form disabled while loading. Spinner colour matches button text colour.

### Icon-only buttons

Square (height = width). Always have an `aria-label`. Always have a Tooltip.

---

## Input design

```
Height:        36px
Border:        1px solid #E5E7EB (--border)
Border-radius: 6px (--radius-md)
Background:    #FFFFFF
Padding:       px-3
Font:          14px, --text

Focus:   border 2px solid #557B6B (--border-focus), no outline
Error:   border 2px solid #DC2626
         error text below: 12px, #DC2626
Disabled: bg #F7F7F7, border #E5E7EB, text #A0A0A0, cursor not-allowed
```

**Character counter:**
Aligned bottom-right below the input. `caption` style.

```
< 80% capacity:   --text-muted
80%–99%:          #B45309 (amber)
100%:             #DC2626 (red)
```

---

## Card design

```
Background:    #FFFFFF
Border:        1px solid #E5E7EB
Border-radius: 8px (--radius-lg)
Shadow:        --shadow-sm
Padding:       p-5 (default)   p-4 (compact)   p-6 (large)
```

Card header (when used):

```
Border-bottom: 1px solid #E5E7EB
Padding:       px-5 py-4
```

**Selectable cards** (pipeline selection, business type selection):

```
Resting:   border 2px solid #E5E7EB   bg #FFFFFF
Hover:     border 2px solid #B0C9BF   bg #F9FDF9
Selected:  border 2px solid #557B6B   bg rgba(85,123,107,0.04)
           + CheckCircle2 icon top-right in #557B6B
```

---

## Metric tile design

```
Background:    #FFFFFF
Border:        1px solid #E5E7EB
Border-radius: 8px
Shadow:        --shadow-sm
Padding:       p-5
Min-width:     140px
```

Structure:

```
Label     body-sm, --text-muted, uppercase, tracking-wide
Value     heading-xl, --text-heading, font-bold
Delta     label-sm pill:
            positive: bg #D7F5A0  border rgba(85,123,107,0.30)  text #3A6B2A
            negative: bg rgba(239,68,68,0.08)  border rgba(239,68,68,0.20)  text #DC2626
```

Grid: `grid-cols-5 gap-4` desktop | `grid-cols-2` tablet | `grid-cols-1` mobile.

---

## Status badge design

Pill shape (`--radius-full`). All variants share the same structure.

```
display:   inline-flex items-center
padding:   px-2 py-0.5
font:      label-sm (12px, font-medium)
border:    1px solid {--status-{name}-border}
bg:        {--status-{name}-bg}
color:     {--status-{name}-text}
```

Status → variable mapping:

```
active          → --status-active-*
pending         → --status-pending-*
report_pending  → --status-pending-*     (same as pending)
draft           → --status-draft-*
paused          → --status-paused-*
closed          → --status-closed-*
failed          → --status-failed-*
forfeited       → --status-forfeited-*
approved        → --status-approved-*
paid            → --status-paid-*
breakout        → --status-breakout-*
```

Pipeline type badges:

```
traffic  → uses --status-approved-* tokens
lead     → uses --status-active-* tokens
```

---

## ActionPill — inline action feedback

**ActionPill is how the system confirms that a user action worked.**
It is not a toast. It does not appear in a corner. It appears exactly where the
user is looking — adjacent to the element they just acted on.

```
Component:  src/components/shared/action-pill.tsx
Hook:       src/hooks/useActionPill.ts
```

### Visual spec

```
Shape:      pill (border-radius: 9999px)
Height:     24px
Padding:    px-2.5
Gap:        gap-1.5 (between icon and text)
Font:       12px, font-medium (label-sm)
Border:     1px solid {variant-border}
Shadow:     none

Variants:
  success   bg rgba(1,149,126,0.10)   border rgba(1,149,126,0.30)   text #01957E   icon CheckCircle2
  pending   bg rgba(234,179,8,0.10)   border rgba(234,179,8,0.30)   text #B45309   icon Clock
  info      bg rgba(85,123,107,0.10)  border rgba(85,123,107,0.25)  text #557B6B   icon Info

Left icon:  14px, colour matches text
Right X:    optional, 12px, --text-muted on rest, #DC2626 on hover
```

### Lifecycle

```
Enter:    opacity: 0 → 1, translateY: 4px → 0, duration 100ms ease
Hold:     3000ms
Exit:     opacity: 1 → 0, duration 200ms ease, then remove from DOM

Manual dismiss: X button click exits immediately

Stacking: one pill per parent at a time.
  New action before previous pill exits → previous exits immediately, new enters.
```

### Positioning by context

```
After a Save/Submit button:
  Pill renders immediately below or to the right of the button, within the same row.

After a table row action (approve, assign, etc.):
  Pill renders in the row's Actions column, temporarily replacing the action icons.
  Icons return when the pill exits.

After a modal confirm (non-destructive):
  Modal closes. Parent page renders the pill on the affected element
  (the new row, the updated badge, the changed value).

After an inline field save:
  Pill renders immediately adjacent to the field's save control.
```

### Usage pattern

```typescript
// In the component
const { showPill, PillSlot } = useActionPill()

// In the mutation onSuccess
onSuccess: () => {
  showPill({ variant: 'success', label: 'Campaign updated' })
  queryClient.invalidateQueries(...)
}

// In the render, place PillSlot next to the trigger element
<div className="flex items-center gap-2">
  <Button onClick={handleSave}>Save</Button>
  <PillSlot />
</div>
```

---

## Toast — errors and alerts only

**Never use a toast to confirm a successful user action. Use ActionPill.**

Toasts are for:

- API failures (5xx errors, network errors)
- Authentication errors (401, session expired)
- System alerts requiring user attention (budget critical, supply gap triggers)

```
Component:  shadcn Toast (useToast hook)
Position:   bottom-right
Width:      360px
z-index:    50

Variants (no "success" variant exists):
  error     left-border 4px solid #DC2626   icon XCircle #DC2626
  warning   left-border 4px solid #B45309   icon AlertTriangle #B45309
  info      left-border 4px solid #557B6B   icon Info #557B6B

Duration:
  error / warning: persistent — user must dismiss
  info:            8000ms auto-dismiss
```

---

## Table design

Built on `@tanstack/react-table`. Wrapped by the shared `DataTable` component.

```
Container:     border 1px solid #E5E7EB, border-radius 8px, overflow hidden

Header row:
  bg:          #F7F7F7
  border-bot:  1px solid #D1D5DB (--border-strong)
  padding:     px-4 py-3
  font:        heading-sm (14px, font-semibold), text #374151

Body row:
  border-bot:  1px solid #F3F4F6
  padding:     px-4 py-3
  font:        body-md (14px)
  hover bg:    #F9FAFB

Selected row:
  bg:          rgba(85,123,107,0.05)
  border-left: 2px solid #557B6B

Expanded row detail:
  bg:          #F9FAFB
  padding:     px-6 py-4
  border-top:  1px solid #E5E7EB
```

**Sort indicator:**

- Unsorted: sort icon at --text-muted opacity, visible on header hover
- Sorted: `ArrowUp` / `ArrowDown` at #557B6B, always visible

**Column visibility toggle:**
Popover (shadcn) triggered by "Columns" button. Checklist of available columns,
checkbox per item. Checked = visible.

**CSV download:**
Ghost button with `Download` icon. Calls `exportToCsv(rows, filename)` from
`#/lib/utils`. Exports currently visible columns only.

---

## Pagination

```
Container:    flex items-center justify-between px-4 py-3, border-top 1px solid #E5E7EB

Left:         "Showing 1–25 of 143" — body-sm, --text-muted
Right:        prev arrow | page number buttons | next arrow

Page button (default):   ghost variant, 32px square
Page button (active):    bg #557B6B, text white, border #557B6B
Disabled arrow:          opacity 40%
```

Rows per page: shadcn Select, options [10, 25, 50, 100].

---

## Sidebar design

```
Width expanded:   240px
Width collapsed:  56px (icon-only rail)
Background:       #060606
Transition:       width 200ms ease
```

**Structure:**

```
Sidebar
  ├── Header (56px)
  │     Logo mark (always) + wordmark "Scaloo" (hidden when collapsed)
  │     Collapse toggle: ChevronLeft (expanded) / ChevronRight (collapsed)
  │
  ├── Nav (flex-1, overflow-y auto)
  │     ┌ Dashboard
  │     ├ Campaigns
  │     ├ Brands               [Admin, Super Admin]
  │     ├ Humans               [Admin, Super Admin]
  │     ├ Payment              [Admin, Super Admin]
  │     ├ Reports              [Admin, Super Admin]
  │     ├ Notifications        [all]  ← badge: unresolved count
  │     ├ Settings             [all]
  │     │
  │     ├ ── divider ──        [Super Admin only below this line]
  │     │
  │     ├ Platform Settings    [Super Admin]
  │     └ Users                [Super Admin]
  │
  └── Footer (always visible)
        Avatar + name + role badge (collapsed: avatar only)
        Logout button (collapsed: icon only)
```

**Nav item:**

```
Layout:   flex items-center gap-3, px-3 py-2, rounded-md
Icon:     20px
Label:    label-md, --sidebar-text

Hover:    bg --sidebar-item-hover-bg
Active:   bg --sidebar-item-active-bg
          left border: 3px solid --sidebar-active-bar (#557B6B)
          icon + label: --sidebar-text-active (#FFFFFF)
```

**Section divider:**

```
1px solid rgba(255,255,255,0.08), mx-3, my-2
```

**Collapsed state (56px):**

- Labels hidden. Icons centred.
- Every nav item wrapped in a `Tooltip` from shadcn:
  `side="right"`, `sideOffset={8}`, content = nav label
- Tooltip only active when sidebar is collapsed. Instant (no delay).
- Footer: avatar only, logout icon only. Tooltip on logout: "Sign out".

**Collapse toggle:**

- Positioned bottom of header, right-aligned
- Persists expanded/collapsed state to `localStorage` under key `sidebar_collapsed`

---

## Topbar design

```
Height:         56px
Background:     #FFFFFF
Border-bottom:  1px solid #E5E7EB
Padding:        px-6
```

Layout:

```
[Breadcrumb / page title]    flex-1   heading-md   --text-heading
[Date filter]                centre   conditional  (see below)
[Notification bell]          right    icon button  badge with count
[Avatar dropdown]            right    32px circle  initials fallback
```

**Date filter:**
Shown on: Dashboard, campaign pages, brand profile, Humans module.
Hidden on: Settings, Users, Platform Settings, Reports template builder.

shadcn Select with options: Today | Last 7 days | This cycle | All time | Custom range.
Custom range: DateRangePicker popover.

**Avatar dropdown (shadcn DropdownMenu):**

```
Trigger:  32px avatar (bg #557B6B, white initials), border 1px solid rgba(85,123,107,0.30)
Items:
  My Profile  → /settings
  Settings    → /settings
  ─ divider ─
  Sign out    → logout mutation → /login
```

---

## Modal and Drawer design

### Modal (Dialog)

```
Overlay:    rgba(0,0,0,0.45) — no backdrop blur
Container:  bg white, border-radius 8px, shadow --shadow-lg

Sizes:
  sm    max-w-sm  (384px)  — confirms, single-field prompts
  md    max-w-md  (448px)  — standard modals
  lg    max-w-lg  (512px)  — forms, multi-section content
  xl    max-w-xl  (576px)  — large forms, review screens
  2xl   max-w-2xl (672px)  — multi-step modals (New Cycle)

Structure:
  Header:   px-6 pt-6 pb-4   heading-lg   border-bottom 1px solid #E5E7EB
  Body:     px-6 py-4        body-md
  Footer:   px-6 pt-4 pb-6   flex justify-end gap-3

Close X:    top-right of header, icon button sm, ghost
            Hidden on destructive confirms
```

**Destructive confirm pattern:**

- Backdrop click: disabled
- ESC: fires Cancel behaviour (does not silently close)
- Confirm button: `destructive` variant
- Irreversible actions require a checkbox "I confirm..." before the button activates

**Multi-step modal (e.g. New Cycle):**

- Stepper below modal title (persistent through steps)
- Body content swaps per step
- Header and footer persistent
- Last step footer: "Save as Draft" (secondary) + "Save & Activate" (primary)

### Drawer (Sheet)

```
Side:       right
Width:      50% desktop, 100vw mobile
Background: #FFFFFF
Border-left: 1px solid #E5E7EB
Shadow:     --shadow-lg (left-facing)
Overlay:    same as modal

Header:     px-6 pt-6 pb-4   heading-lg   border-bottom
Body:       px-6 py-4   overflow-y-auto   flex-1
Footer:     px-6 py-4   border-top 1px solid #E5E7EB   flex justify-end gap-3
```

Campaign Settings drawer: sticky left sub-nav for sections within the drawer.
Active section indicator mirrors nav item pattern (3px left bar, #557B6B).

---

## Form design

**Field anatomy:**

```
Label       label-md, --text, mb-1.5
Input       (see Input section)
Helper      body-sm, --text-muted, mt-1
Error       body-sm, #DC2626, mt-1   (replaces helper)
```

**Multi-step form stepper (campaign creation):**

```
Container:  flex items-center gap-0, mb-8

Step indicator:
  Circle: 24px, border 2px
  Label:  label-sm below circle (hidden on mobile)

  Upcoming:   border #D1D5DB   bg white         text #D1D5DB
  Active:     border #557B6B   bg #557B6B        text white
  Completed:  border #01957E   bg #01957E        icon Check white

Connector line between steps:
  Upcoming → upcoming:     1px solid #D1D5DB
  Completed → anything:    1px solid #01957E
```

**TagInput (multi-select chips):**

```
Container: border 1px solid #E5E7EB, rounded-md, min-h-[36px], px-2 py-1.5, flex flex-wrap gap-1.5

Chip:
  bg:      rgba(85,123,107,0.10)
  border:  1px solid rgba(85,123,107,0.25)
  text:    label-sm, #557B6B
  radius:  --radius-full
  X icon:  12px, --text-muted at rest, #DC2626 on hover

Input inside: no border, outline-none, body-md
```

---

## Empty state

```
Container:  flex flex-col items-center justify-center py-16 text-center
Icon:       48px, --text-muted, opacity 40%
Heading:    heading-md, --text-heading, mt-4
Body:       body-md, --text-muted, mt-2, max-w-sm
CTA button: primary, mt-6 (optional)
```

Icon by context:

```
No campaigns   → Megaphone
No advocates   → Users
No brands      → Building2
No payments    → CreditCard
No reports     → FileText
No alerts      → BellOff
No results     → Search or FilterX
```

---

## Loading skeleton

```
Base: bg-[#E5E7EB], rounded, animate-pulse

Variants:
  text-sm     h-3  rounded-full  w-24
  text-md     h-4  rounded-full  w-32
  text-lg     h-5  rounded-full  w-48
  block-sm    h-8    w-full
  block-md    h-12   w-full
  block-lg    h-32   w-full
  table-row   h-12   w-full  (× 6 for table loading)
  tile        h-24   w-full  rounded-lg
```

---

## Responsive breakpoints

Tailwind defaults, unmodified.

```
sm    640px    mobile landscape
md    768px    tablet portrait — sidebar collapses to icon rail
lg    1024px   tablet landscape / small desktop
xl    1280px   desktop
2xl   1536px   wide desktop
```

**Mobile rules:**

- Sidebar: hidden, hamburger opens full-screen overlay at z-50
- Modals: full-screen (`max-w-full h-full rounded-none`)
- Drawers: full-screen
- Metric tiles: `grid-cols-2` (last tile full-width if count is odd)
- Tables: `overflow-x-auto`, first two columns `sticky left-0 bg-white`
- Stepper labels: hidden, circles only
- All interactive elements: min 44×44px tap target

---

## Focus and accessibility

- Focus ring: `outline: 2px solid #557B6B; outline-offset: 2px` — applied globally
- Never `outline: none` without an equivalent visible replacement
- All decorative Lucide icons: `aria-hidden="true"`
- All icon-only buttons: `aria-label` required
- All form inputs: associated `<label>` (use shadcn Label)
- Live state badges: `role="status"` where appropriate
- Modals: focus trap (shadcn Dialog handles this)
- Keyboard: Tab, Enter, Space, Escape all work on every interactive element

WCAG AA contrast:

```
Body text on white:   #060606 / #FFFFFF  → 21:1   ✓
Muted on white:       #6B7280 / #FFFFFF  → 4.6:1  ✓
White on teal:        #FFFFFF / #557B6B  → 4.7:1  ✓
White on emerald:     #FFFFFF / #01957E  → 4.5:1  ✓
```

---

## Animation

Minimal. This is a professional tool.

```
Standard:          150ms ease  (--transition-base)
Sidebar toggle:    200ms ease  (width only)
Modal:             shadcn default (150ms fade + scale from 95%)
Drawer:            200ms slide from right
ActionPill enter:  100ms ease (opacity + translateY)
ActionPill exit:   200ms ease (opacity)
Skeleton:          animate-pulse (Tailwind, 2s)
Spinner:           animate-spin (Tailwind)
```

Never animate:

- Table row reorders
- Column visibility changes
- Pagination page changes
- Form validation error appearances

---

## Icons

`lucide-react` only. No other icon libraries. No custom SVGs unless no Lucide icon fits.

**Sizes:**

```
Nav items:         size={20}
Buttons:           size={16}
Table row actions: size={16}
ActionPill:        size={14}
Status indicators: size={14}
Empty states:      size={48}
```

**Consistent assignments:**

```
Campaign      → Megaphone
Brand         → Building2
Humans        → Users
Advocate      → User
Payment       → CreditCard
Reports       → FileText
Notifications → Bell
Settings      → Settings
Platform      → Shield
Users (admin) → UserCog
Dashboard     → LayoutDashboard
Cycle         → RefreshCw
Tracking link → Link2
Copy          → Copy
Edit          → Pencil
Delete        → Trash2
Suspend       → UserMinus
Close / X     → X
Check         → Check
Warning       → AlertTriangle
Info          → Info
Error         → XCircle
Success       → CheckCircle2
Pending       → Clock
Loading       → Loader2 (animate-spin)
Collapse      → ChevronLeft / ChevronRight
Row expand    → ChevronDown / ChevronUp
Sort asc      → ArrowUp
Sort desc     → ArrowDown
Download CSV  → Download
Filter cols   → SlidersHorizontal
Add           → Plus
Remove        → Minus
Search        → Search
```

---

## Component index

```
src/components/
  ui/                          ← shadcn generated (never edit directly)
  layout/
    page-shell.tsx             ← sidebar + topbar + page slot wrapper
    sidebar.tsx                ← full sidebar: collapse, tooltips, role nav
    topbar.tsx                 ← breadcrumb, date filter, bell, avatar
    breadcrumb-bar.tsx         ← max 3 levels, each a link except last
  tables/
    data-table.tsx             ← TanStack Table wrapper
    table-pagination.tsx       ← page controls + count + rows-per-page
    column-visibility-toggle.tsx
    export-csv-button.tsx
  modals/                      ← one file per modal, kebab-case
    confirm-modal.tsx          ← shared destructive confirm pattern
  forms/
    form-field.tsx             ← label + input + error + helper
    tag-input.tsx              ← multi-select chips
    character-counter.tsx
  charts/
    bar-chart-card.tsx
    line-chart-card.tsx
  shared/
    metric-tile.tsx            ← value + label + delta
    status-badge.tsx           ← all status variants
    action-pill.tsx            ← inline action feedback (not a toast)
    empty-state.tsx            ← icon + heading + body + optional CTA
    loading-skeleton.tsx       ← all skeleton variants
    role-guard.tsx             ← redirects on role mismatch
    page-title.tsx             ← sets document.title + topbar context
```

---

## Do not do

- Do not add gradients to any surface, button, or card.
- Do not use shadows heavier than `--shadow-lg`.
- Do not use border-radius larger than `--radius-xl` (12px).
- Do not use any colour outside the palette. If a new colour is needed, add it to both
  `styles.css` and this document before using it anywhere.
- Do not hardcode hex values in component files. CSS variables only.
- Do not use `font-weight: 800` or `900`.
- Do not use opacity to simulate a darker colour — use a darker variable.
- Do not use animation durations above 300ms for UI interactions.
- Do not add icon libraries other than `lucide-react`.
- Do not use toasts to confirm successful user actions. That is `ActionPill`'s job.
- Do not place `ActionPill` in a corner or as a floating overlay — it must appear
  inline, adjacent to the element the user just acted on.
