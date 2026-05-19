# Warm UI

A six-component starter library with a Warm/Playful motion personality. Built on
React 19, Vite 5, Tailwind v4, Radix UI, Motion, and Sonner. Distributed
shadcn-style — copy what you need, no version lock-in.

## Components

- **Button** — 4 variants, 3 sizes, 2 shapes, loading state, scale-on-press feedback.
- **Card** — header / body / footer subcomponents, optional `interactive` hover lift.
- **Dialog** — asymmetric enter/exit timing, scale-from-center, backdrop blur.
- **Tabs** — Motion `layoutId` indicator, optional clip-path color transition.
- **Tooltip** — origin-aware scale from the trigger, skip-delay on subsequent hovers.
- **Toast** — Sonner-powered, token-themed, swipe-to-dismiss with velocity.

## Quick start

```bash
pnpm install
pnpm storybook
```

Visit http://localhost:6006.

## Scripts

| Script                 | Purpose                                |
| ---------------------- | -------------------------------------- |
| `pnpm dev`             | Vite playground                        |
| `pnpm storybook`       | Component demo + docs                  |
| `pnpm test`            | Vitest unit tests                      |
| `pnpm test:storybook`  | Storybook interaction + axe a11y tests |
| `pnpm typecheck`       | `tsc --noEmit`                         |
| `pnpm lint`            | ESLint                                 |
| `pnpm format`          | Prettier                               |
| `pnpm build`           | Production build (Vite playground)     |
| `pnpm build-storybook` | Static Storybook site                  |

## Use the components in another project

```bash
npx shadcn add --registry ./path/to/this/repo/registry.json button
```

Or point at a hosted `registry.json` once published.

## Design system

- **Tokens:** three layers — primitives, semantic, component. See `src/styles/`.
- **Motion:** shared presets in `src/lib/motion.ts`. Follows Emil Kowalski's principles
  ([animations.dev](https://animations.dev/)).
- **Theming:** `class="dark"` on the root, override semantic tokens for brand themes.

See the spec at `docs/superpowers/specs/2026-05-18-ui-library-design.md` for the
full design rationale.
