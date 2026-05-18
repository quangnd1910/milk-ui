# UI Component Library — Design Spec

**Status:** Draft for review
**Date:** 2026-05-18
**Owner:** Quang
**Personality:** Warm / Playful (Sonner · Family · Arc references)

## 1. Goal

Ship a small starter component library — six components plus a design system foundation — using React 19, Vite 5, Tailwind v4, Radix UI, Motion (motion.dev), and Storybook 8. Distribute components shadcn-style: consumers copy source into their repo via a `registry.json` rather than installing a versioned npm package.

The library must look and feel intentional from the first click. Every motion decision follows Emil Kowalski's design engineering principles ([animations.dev](https://animations.dev/)) — no `transition: all`, no `scale(0)` entries, custom easing curves, asymmetric enter/exit timing, `prefers-reduced-motion` honored everywhere.

## 2. Non-goals

- Not an npm-published package. No Vite library build, no `dist/`.
- No drawer, sheet, command palette, dropdown menu, popover, select, accordion, slider, switch, form primitives, table, calendar, or charts in v0.1.
- No page/route transitions — out of scope for a component library.
- No monorepo / pnpm workspaces — overkill for six components.
- No visual regression testing (Chromatic/Loki) in v0.1 — deferred to v0.2.
- No docs site beyond Storybook.

## 3. Stack

| Layer | Choice |
|---|---|
| Bundler / dev | Vite 5 |
| Framework | React 19, TypeScript 5 (strict) |
| Styling | Tailwind v4 (`@theme` + native CSS variables) |
| Variants | `class-variance-authority` + `tailwind-merge` + `clsx` |
| A11y primitives | `@radix-ui/react-dialog`, `react-tabs`, `react-tooltip` |
| Motion | `motion` v11 (motion.dev) |
| Toast | `sonner` (used as-is, themed) |
| Demo / docs | Storybook 8 with Vite framework |
| Addons | `addon-essentials`, `addon-a11y`, `addon-themes`, `addon-interactions` |
| Tests | Vitest + Testing Library, Storybook `play()` + `@storybook/test` |
| Package manager | pnpm |
| Lint / format | ESLint flat config, Prettier, `eslint-plugin-storybook` |
| Hooks | Husky + lint-staged |

## 4. Architecture

Single-package application. One `package.json`. Vite runs the dev playground; Storybook is the demo and documentation surface; components live in `src/components/ui/`. `registry.json` exposes them for shadcn-style consumption (`npx shadcn add <component>` against a local or future hosted registry).

Rejected alternatives:

- **pnpm monorepo (`packages/ui` + `apps/storybook`)** — clean separation, but adds a workspace, a tsconfig project graph, and two build pipelines for six components.
- **Vite library mode + publish to npm** — conflicts with the shadcn-style distribution choice; the two want different output shapes.

## 5. File layout

```
.
├── .storybook/
│   ├── main.ts
│   └── preview.ts
├── src/
│   ├── styles/
│   │   ├── tokens.css        # primitives (colors, radii, durations, easings)
│   │   ├── semantic.css      # surface/fg/accent/border per theme
│   │   └── global.css        # resets + Tailwind v4 @theme bridge
│   ├── lib/
│   │   ├── cn.ts             # clsx + tailwind-merge
│   │   └── motion.ts         # shared easing/spring/duration presets
│   ├── components/ui/
│   │   ├── button/
│   │   │   ├── Button.tsx
│   │   │   ├── button.variants.ts
│   │   │   └── Button.stories.tsx
│   │   ├── card/
│   │   │   ├── Card.tsx
│   │   │   ├── card.variants.ts
│   │   │   └── Card.stories.tsx
│   │   ├── dialog/
│   │   │   ├── Dialog.tsx
│   │   │   ├── dialog.variants.ts
│   │   │   └── Dialog.stories.tsx
│   │   ├── tabs/
│   │   │   ├── Tabs.tsx
│   │   │   ├── tabs.variants.ts
│   │   │   └── Tabs.stories.tsx
│   │   ├── tooltip/
│   │   │   ├── Tooltip.tsx
│   │   │   ├── tooltip.variants.ts
│   │   │   └── Tooltip.stories.tsx
│   │   └── toast/
│   │       ├── Toaster.tsx   # wraps Sonner <Toaster /> with our tokens
│   │       ├── toast.ts      # re-exports toast() with typed helpers
│   │       └── Toast.stories.tsx
│   └── stories/
│       ├── Welcome.mdx
│       ├── DesignTokens.mdx
│       ├── MotionPrinciples.mdx
│       └── Theming.mdx
├── registry.json
├── tailwind.config.ts        # minimal — @theme does most of it
├── tsconfig.json
├── package.json
├── vite.config.ts
└── README.md
```

File size budget per `~/.claude/rules/web/coding-style.md`: typical 200–400 lines, hard cap 800.

## 6. Design token system

Three layers, top-down. The rule that makes re-theming possible: **for colors and surfaces, components consume semantic tokens only, never primitives.** Motion tokens (durations, easings) are intent-named in the primitive file (`--duration-tooltip`, `--ease-out`) and consumed directly — they need no semantic layer because their names already encode intent.

### Layer 1 — Primitives (`src/styles/tokens.css`)

Raw values. No meaning. OKLCH color ramps (12 steps per hue), radii, durations, easings, font scales.

```css
:root {
  --neutral-50:  oklch(98% 0 0);
  --neutral-100: oklch(96% 0 0);
  /* … 200..900 */

  --orange-500: oklch(70% 0.18 45);
  --orange-600: oklch(64% 0.20 42);

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-pill: 999px;

  --duration-press:     160ms;
  --duration-tooltip:   150ms;
  --duration-tooltip-x: 100ms;
  --duration-tabs:      180ms;
  --duration-dialog:    240ms;
  --duration-dialog-x:  180ms;

  --ease-out:    cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
}
```

### Layer 2 — Semantic (`src/styles/semantic.css`)

Meaning per theme. Dark mode lives here, scoped to `.dark`.

```css
:root {
  --surface-1: var(--neutral-50);
  --surface-2: var(--neutral-100);
  --fg:        var(--neutral-900);
  --fg-muted:  var(--neutral-600);
  --border:    var(--neutral-200);
  --accent:    var(--orange-500);
  --accent-fg: oklch(98% 0 0);
  --ring:      var(--orange-500);
}
.dark {
  --surface-1: oklch(14% 0 0);
  --surface-2: oklch(18% 0 0);
  --fg:        var(--neutral-50);
  --fg-muted:  var(--neutral-400);
  --border:    oklch(26% 0 0);
  --accent:    var(--orange-500);
  --accent-fg: oklch(14% 0 0);
  --ring:      var(--orange-500);
}
```

### Layer 3 — Component tokens

Encoded inside each component's `*.variants.ts` via CVA. References semantic tokens only.

### Tailwind v4 bridge (`src/styles/global.css`)

```css
@import "tailwindcss";
@import "./tokens.css";
@import "./semantic.css";

@theme {
  --color-surface-1: var(--surface-1);
  --color-surface-2: var(--surface-2);
  --color-fg:        var(--fg);
  --color-fg-muted:  var(--fg-muted);
  --color-border:    var(--border);
  --color-accent:    var(--accent);
  --color-accent-fg: var(--accent-fg);
  --color-ring:      var(--ring);

  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
}
```

Outcome: `bg-surface-1 text-fg rounded-md ring-1 ring-ring` are valid utilities that re-theme for free.

### Dark mode toggle

Standard `class="dark"` on `<html>`. Storybook gets a toolbar toggle via `@storybook/addon-themes`.

## 7. Motion specifications

Personality: **Warm / Playful**. Reference: Sonner, Family, Arc. Slightly slower than Crisp (200–300ms vs 100–200ms), springs allowed on drawer/toast/drag, mildly bouncy (0.20–0.25), radius 10–14px or pill.

Shared presets (`src/lib/motion.ts`):

```ts
export const easing = {
  out:   [0.23, 1, 0.32, 1],     // entering / exiting
  inOut: [0.77, 0, 0.175, 1],    // on-screen movement
} as const;

export const spring = {
  drawer: { type: 'spring', duration: 0.5, bounce: 0.25 },
  toast:  { type: 'spring', duration: 0.4, bounce: 0.2  },
} as const;

export const duration = {
  press:     0.16,
  tooltip:   0.15,
  tooltipX:  0.10,
  tabs:      0.18,
  dialog:    0.24,
  dialogX:   0.18,
} as const;
```

Per component:

### Button

- **Frequency:** constant (many per session). No entry animation.
- **Press:** `transform: scale(0.96)` on `:active`, CSS transition (interruptible), `--duration-press` `--ease-out`.
- **Hover:** subtle background shift via Tailwind utility, 150ms `ease`, **gated by `@media (hover: hover) and (pointer: fine)`**.
- **Focus:** instant ring — no transition (focus is not motion).
- **Loading state:** in-button spinner spins fast (perceived performance — Emil's principle).
- **Variants (CVA):** `variant: 'default' | 'secondary' | 'ghost' | 'destructive'`, `size: 'sm' | 'md' | 'lg'`, `shape: 'rounded' | 'pill'`.

### Card

- **Frequency:** passive. No entry animation.
- **Hover (only when `interactive` prop):** `translateY(-2px)` + shadow swap, 200ms `ease`, gated by hover media query.
- **Press (only when `interactive`):** `scale(0.99)`, 100ms `--ease-out`.
- **Variants:** `padding: 'sm' | 'md' | 'lg'`, `interactive: boolean`.

### Dialog

- **Frequency:** occasional. Worth animating.
- **Open:** `scale(0.96) → 1` + `opacity 0 → 1`, `--duration-dialog`, `--ease-out`. Backdrop fades 200ms `ease`.
- **Close:** asymmetric — `--duration-dialog-x` (180ms), starts from current state.
- **transform-origin:** `center` (modal exception per Emil — modals are not anchored to a trigger).
- **Implementation:** Motion `AnimatePresence` wrapping Radix Dialog primitives for interruptibility.
- **Variants:** `size: 'sm' | 'md' | 'lg' | 'full'`, `scrollable: boolean`.

### Tabs

- **Frequency:** repeated (tens per session). Animation **drastically reduced** per Emil's framework.
- **Active indicator:** Motion `layoutId` shared element, 180ms cubic-bezier `--ease-in-out`.
- **Content swap:** opacity-only, 150ms `ease`. No transform on content.
- **`crispActiveText` prop (default `false`):** when true, applies Emil's clip-path technique — duplicate the tab list, clip the "active" copy, animate the clip on tab change for a seamless color transition.
- **Variants:** `orientation: 'horizontal' | 'vertical'`, `crispActiveText: boolean`.

### Tooltip

- **Frequency:** repeated (hover-triggered).
- **Open:** `opacity 0 → 1` + `scale(0.97) → 1`, `--duration-tooltip` (150ms), `--ease-out`.
- **Close:** `--duration-tooltip-x` (100ms) — faster than open.
- **transform-origin:** `var(--radix-tooltip-content-transform-origin)` — scales from the trigger, not center.
- **Skip-delay:** Radix `<TooltipProvider skipDelayDuration={300}>` so once one tooltip is open, hovering adjacent tooltips opens them instantly with no animation.
- **Variants:** `side: 'top' | 'right' | 'bottom' | 'left'`, `align: 'start' | 'center' | 'end'`.

### Toast (Sonner wrapper)

- Use Sonner's defaults wholesale: springs on drag, velocity-based dismissal, pause when tab is hidden, transitions not keyframes for stacking, gap-fill pseudo-elements between stacked toasts to maintain hover state.
- We provide: a `<Toaster />` wrapper that passes `theme={resolvedTheme}`, position, and our semantic CSS variables for styling.
- We re-export `toast()` with typed helpers for `toast.success`, `toast.error`, `toast.promise`, `toast.loading`.

### Reduced motion

Every component honors `@media (prefers-reduced-motion: reduce)` by dropping transforms and keeping opacity transitions only (per Emil — reduced motion is "fewer and gentler," not zero). Storybook ships a toolbar toggle to verify visually.

## 8. Distribution (shadcn-style)

`registry.json` at the repo root lists each component with its source files and dependencies:

```json
{
  "components": [
    {
      "name": "tokens",
      "type": "registry:style",
      "files": [
        { "path": "src/styles/tokens.css",   "type": "registry:style" },
        { "path": "src/styles/semantic.css", "type": "registry:style" },
        { "path": "src/styles/global.css",   "type": "registry:style" }
      ]
    },
    {
      "name": "motion",
      "type": "registry:lib",
      "files": [
        { "path": "src/lib/motion.ts", "type": "registry:lib" }
      ]
    },
    {
      "name": "button",
      "type": "registry:ui",
      "dependencies": ["class-variance-authority", "clsx", "tailwind-merge"],
      "registryDependencies": ["tokens"],
      "files": [
        { "path": "src/components/ui/button/Button.tsx",          "type": "registry:ui" },
        { "path": "src/components/ui/button/button.variants.ts",  "type": "registry:ui" }
      ]
    }
    // … card, dialog (registryDependencies: ["motion", "tokens"]),
    //    tabs, tooltip, toast (dependencies: ["sonner"])
  ]
}
```

The `tokens` and `motion` entries expose `src/styles/*.css` and `src/lib/motion.ts` so component entries can list them as `registryDependencies` and consumers get the design system pulled transitively.

Initial consumer experience: clone the repo or point `npx shadcn` at the local registry file. Hosted registry (e.g. GitHub Pages serving `registry.json`) is a v0.2 concern.

## 9. Storybook structure

Sidebar order, intentionally story-first:

```
Welcome
Design System
  ├─ Tokens          live grid of colors, radii, durations
  ├─ Motion          easing curves visualized, durations sampled
  └─ Theming         light/dark toggle demo + how to extend
Components
  ├─ Button
  ├─ Card
  ├─ Dialog
  ├─ Tabs
  ├─ Tooltip
  └─ Toast
Patterns
  └─ Form Dialog     Dialog + Button + Card composition
```

Per component story file:

- `Default` story — canonical usage.
- One story per CVA variant.
- One interaction story with a `play()` function (programmatic open/click/dismiss) — doubles as a smoke test.
- `parameters.docs.description` explains every motion choice (what easing, why; what duration, why).

Toolbars: theme (light/dark), background (surface-1/surface-2), reduced-motion toggle.

Addons: `addon-essentials`, `addon-a11y` (axe), `addon-themes`, `addon-interactions`.

## 10. Accessibility

- All interactive components built on Radix primitives — keyboard navigation, focus management, ARIA, focus traps come from Radix.
- `@storybook/addon-a11y` runs axe on every story; violations surface in the Storybook UI; `test-storybook` runs in CI and fails the build on violations.
- Touch-device hover states gated behind `@media (hover: hover) and (pointer: fine)` per Emil.
- Reduced motion: opacity-only fallbacks per component, manually verifiable via Storybook toolbar.

## 11. Testing strategy

| Layer | Tool | Scope |
|---|---|---|
| Unit | Vitest + Testing Library | `cn()`, `*.variants.ts`, any pure utility/hook |
| Component interaction | Storybook `play()` + `@storybook/test` | Dialog open/close + focus trap, Tabs switch, Tooltip hover |
| Accessibility | `@storybook/addon-a11y` (axe) in every story; `@storybook/test-runner` in CI | Per-story axe violations fail the build |
| Lint / format | ESLint flat config + Prettier + `eslint-plugin-storybook` | Standard |
| Types | `tsc --noEmit` in CI | strict |
| Hooks | Husky + lint-staged | Prettier + ESLint on staged files only |

Coverage target: not a line-count percentage. The meaningful measures for a six-component library are **100% of CVA variants have at least one story** and **100% of components have at least one `play()` interaction test**. Visual regression deferred to v0.2.

## 12. Open questions / future work (v0.2+)

- Visual regression (Chromatic or Loki). Add when there is a second contributor.
- Hosted registry endpoint so `npx shadcn add` works without cloning.
- Additional components: Drawer (Vaul wrapper, springs), Dropdown, Select, Popover, Sheet.
- Page transition skill / framework recipes (Next.js, Remix, Astro).
- Multi-brand theming demo — second semantic palette overlay.

## 13. References

- Emil Kowalski's design engineering philosophy — [animations.dev](https://animations.dev/). Codified in the local `animate` skill.
- Sonner principles ("Building Loved Components") — applied directly via the Sonner dependency.
- shadcn/ui registry model — distribution pattern.
- Tailwind v4 `@theme` — token bridge.
