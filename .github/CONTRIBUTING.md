# Contributing

This project uses Bun, TanStack Start, React, TypeScript, TailwindCSS, and shadcn/ui. Follow `AGENT.md`, `FOUNDATION.md`, and `DESIGN.md` when changing application code.

## Branching and Pull Requests

- `main` is production and release-ready.
- `dev` is the integration branch for active work.
- Create feature, fix, chore, and documentation branches from the latest `dev`.
- Open normal pull requests into `dev`.
- Open pull requests into `main` only for releases from `dev`.
- Keep pull requests focused and small enough to review.

Recommended branch names:

```bash
feature/campaign-dashboard
fix/sidebar-collapse
chore/update-ci
docs/contributing-guide
```

## Local Workflow

Install dependencies:

```bash
bun install
```

Run the app:

```bash
bun run dev
```

Before opening a pull request, run:

```bash
bun run format
bun run lint
bun run test
bun run build
```

GitHub Actions runs the same validation on pushes and pull requests targeting `main` and `dev`.

## Commit Messages

Use lowercase, imperative present tense, with no trailing period.

Good examples:

```text
add campaign creation step
fix sidebar collapse tooltip z-index
update metric tile delta colour
remove toast from approve payout mutation
```

Do not bypass hooks with `git commit --no-verify`. If a hook fails, fix the underlying issue and commit again.

## Code Expectations

- Use strict TypeScript. Do not use `as any`.
- Use `#/` imports for app modules. Avoid relative imports that go more than one level up.
- Use kebab-case for component and page filenames in `src/`.
- Use TanStack Query for server state.
- Use TanStack Form for forms.
- Use TanStack Table for data tables.
- Use `ActionPill` for successful action feedback. Do not use success toasts.
- Use toasts only for errors and system alerts.
- Do not edit `src/routeTree.gen.ts` manually.
- Do not manually edit `bun.lock`.
- Do not commit secrets, credentials, or `.env` values.

## Design Expectations

- Follow `DESIGN.md` for colour, spacing, typography, motion, and component behaviour.
- Do not hardcode hex values in component files.
- Use Tailwind utility classes and `cn()` for conditional class merging.
- Use `lucide-react` for icons.
- Keep UI changes accessible: labels for inputs, `aria-label` on icon-only buttons, and visible focus states.
