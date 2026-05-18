# UI Component Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a six-component starter UI library (Button, Card, Dialog, Tabs, Tooltip, Toast) with a three-layer token system, Warm/Playful motion personality, and shadcn-style distribution, demoed via Storybook.

**Architecture:** Single-package React 19 + Vite 5 + TypeScript app. Tailwind v4 with `@theme` bridges CSS custom properties from a primitives → semantic token system into utility classes. Components are built on Radix UI primitives, animated with Motion (motion.dev) using Emil Kowalski's design engineering principles, and exposed via `registry.json` for shadcn-style consumption. Storybook is the demo and documentation surface; Vitest + Storybook `play()` + axe via `@storybook/addon-a11y` provide test coverage.

**Tech Stack:** Vite 5, React 19, TypeScript 5 (strict), Tailwind v4, Radix UI (`react-dialog`, `react-tabs`, `react-tooltip`), Motion v11, Sonner, `class-variance-authority`, `clsx`, `tailwind-merge`, Storybook 8 (Vite framework), Vitest, ESLint flat config, Prettier, Husky, lint-staged, pnpm.

**Spec:** `docs/superpowers/specs/2026-05-18-ui-library-design.md`

---

## Phase 1 — Foundation (Tasks 1-6)

### Task 1: Initialize pnpm package and install runtime dependencies

**Files:**
- Create: `package.json`

- [ ] **Step 1: Initialize package.json**

Run from repo root:

```bash
pnpm init
```

Then replace `package.json` contents:

```json
{
  "name": "ui-library",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:storybook": "test-storybook",
    "lint": "eslint .",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit",
    "prepare": "husky"
  }
}
```

- [ ] **Step 2: Install runtime dependencies**

```bash
pnpm add react@^19 react-dom@^19 \
  @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-tooltip \
  motion sonner \
  class-variance-authority clsx tailwind-merge
```

Expected: pnpm resolves and installs, prints lockfile created.

- [ ] **Step 3: Install dev dependencies (build + lint + test)**

```bash
pnpm add -D vite@^5 @vitejs/plugin-react typescript@^5 \
  @types/react@^19 @types/react-dom@^19 \
  tailwindcss@^4 @tailwindcss/vite \
  vitest @testing-library/react @testing-library/jest-dom jsdom \
  eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh \
  prettier prettier-plugin-tailwindcss \
  husky lint-staged
```

Expected: install completes. No peer dep warnings other than React 19 RC notices (acceptable).

- [ ] **Step 4: Install Storybook**

```bash
pnpm dlx storybook@latest init --type react --builder vite --yes
```

Expected: Storybook scaffolds `.storybook/` and sample stories under `src/stories/`. We'll replace those in later tasks.

- [ ] **Step 5: Install Storybook addons + test runner**

```bash
pnpm add -D @storybook/addon-a11y @storybook/addon-themes \
  @storybook/test @storybook/test-runner eslint-plugin-storybook
```

Expected: install completes.

- [ ] **Step 6: Commit**

```bash
git add package.json pnpm-lock.yaml .storybook
git commit -m "chore: initialize pnpm package and install dependencies"
```

---

### Task 2: TypeScript, ESLint, Prettier configuration

**Files:**
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `eslint.config.js`
- Create: `.prettierrc`
- Create: `.prettierignore`

- [ ] **Step 1: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src", "vite.config.ts", "vitest.config.ts", ".storybook"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 2: Write `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "skipLibCheck": true,
    "composite": true,
    "noEmit": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 3: Write `eslint.config.js`**

```js
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import storybook from "eslint-plugin-storybook";

export default tseslint.config(
  { ignores: ["dist", "storybook-static", "node_modules"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: { ecmaVersion: 2022 },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  ...storybook.configs["flat/recommended"],
);
```

- [ ] **Step 4: Write `.prettierrc`**

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

- [ ] **Step 5: Write `.prettierignore`**

```
node_modules
dist
storybook-static
pnpm-lock.yaml
```

- [ ] **Step 6: Run typecheck + lint to verify configs parse**

```bash
pnpm typecheck
pnpm lint
```

Expected: both exit 0 (no source files yet, so nothing to find).

- [ ] **Step 7: Commit**

```bash
git add tsconfig.json tsconfig.node.json eslint.config.js .prettierrc .prettierignore
git commit -m "chore: configure typescript, eslint, prettier"
```

---

### Task 3: Vite config + Tailwind v4 plugin

**Files:**
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Create: `index.html`

- [ ] **Step 1: Write `vite.config.ts`**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 2: Write `vitest.config.ts`**

```ts
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
      css: true,
    },
  }),
);
```

- [ ] **Step 3: Write `src/test/setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 4: Write minimal `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>UI Library Playground</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Commit**

```bash
git add vite.config.ts vitest.config.ts src/test/setup.ts index.html
git commit -m "chore: configure vite, vitest, and html entry"
```

---

### Task 4: Design token CSS layers

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/semantic.css`
- Create: `src/styles/global.css`

- [ ] **Step 1: Write `src/styles/tokens.css`**

```css
:root {
  /* Neutral ramp — OKLCH */
  --neutral-50:  oklch(98% 0 0);
  --neutral-100: oklch(96% 0 0);
  --neutral-200: oklch(92% 0 0);
  --neutral-300: oklch(86% 0 0);
  --neutral-400: oklch(72% 0 0);
  --neutral-500: oklch(60% 0 0);
  --neutral-600: oklch(48% 0 0);
  --neutral-700: oklch(36% 0 0);
  --neutral-800: oklch(24% 0 0);
  --neutral-900: oklch(14% 0 0);

  /* Accent — warm orange */
  --orange-50:  oklch(97% 0.02 60);
  --orange-100: oklch(94% 0.05 55);
  --orange-300: oklch(83% 0.12 50);
  --orange-500: oklch(70% 0.18 45);
  --orange-600: oklch(64% 0.20 42);
  --orange-700: oklch(56% 0.20 40);

  /* Radii */
  --radius-sm:   6px;
  --radius-md:   10px;
  --radius-lg:   14px;
  --radius-pill: 999px;

  /* Durations */
  --duration-press:     160ms;
  --duration-tooltip:   150ms;
  --duration-tooltip-x: 100ms;
  --duration-tabs:      180ms;
  --duration-dialog:    240ms;
  --duration-dialog-x:  180ms;

  /* Easings */
  --ease-out:    cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
}
```

- [ ] **Step 2: Write `src/styles/semantic.css`**

```css
:root {
  --surface-1: var(--neutral-50);
  --surface-2: var(--neutral-100);
  --fg:        var(--neutral-900);
  --fg-muted:  var(--neutral-600);
  --border:    var(--neutral-200);
  --accent:    var(--orange-500);
  --accent-hover: var(--orange-600);
  --accent-fg: oklch(98% 0 0);
  --ring:      var(--orange-500);
  --destructive:    oklch(58% 0.22 25);
  --destructive-fg: oklch(98% 0 0);
}

.dark {
  --surface-1: oklch(14% 0 0);
  --surface-2: oklch(18% 0 0);
  --fg:        var(--neutral-50);
  --fg-muted:  var(--neutral-400);
  --border:    oklch(26% 0 0);
  --accent:    var(--orange-500);
  --accent-hover: var(--orange-300);
  --accent-fg: oklch(14% 0 0);
  --ring:      var(--orange-500);
  --destructive:    oklch(64% 0.22 25);
  --destructive-fg: oklch(98% 0 0);
}
```

- [ ] **Step 3: Write `src/styles/global.css`**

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
  --color-accent-hover: var(--accent-hover);
  --color-accent-fg: var(--accent-fg);
  --color-ring:      var(--ring);
  --color-destructive:    var(--destructive);
  --color-destructive-fg: var(--destructive-fg);

  --radius-sm:   var(--radius-sm);
  --radius-md:   var(--radius-md);
  --radius-lg:   var(--radius-lg);
  --radius-pill: var(--radius-pill);
}

@custom-variant dark (&:where(.dark, .dark *));

html, body {
  background: var(--surface-1);
  color: var(--fg);
  font-family: ui-sans-serif, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

*, *::before, *::after {
  box-sizing: border-box;
}
```

- [ ] **Step 4: Commit**

```bash
git add src/styles
git commit -m "feat(tokens): add primitive, semantic, and tailwind theme bridge"
```

---

### Task 5: `cn()` utility with test

**Files:**
- Create: `src/lib/cn.ts`
- Create: `src/lib/cn.test.ts`

- [ ] **Step 1: Write failing test `src/lib/cn.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins truthy class names", () => {
    expect(cn("a", "b", false && "c", "d")).toBe("a b d");
  });

  it("merges conflicting tailwind classes — later wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-fg", "text-fg-muted")).toBe("text-fg-muted");
  });

  it("ignores null/undefined values", () => {
    expect(cn("a", null, undefined, "b")).toBe("a b");
  });
});
```

- [ ] **Step 2: Run test — expect failure**

```bash
pnpm vitest run src/lib/cn.test.ts
```

Expected: FAIL — "Cannot find module './cn'".

- [ ] **Step 3: Implement `src/lib/cn.ts`**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 4: Run test — expect pass**

```bash
pnpm vitest run src/lib/cn.test.ts
```

Expected: 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cn.ts src/lib/cn.test.ts
git commit -m "feat(lib): add cn() utility for class merging"
```

---

### Task 6: Motion presets + Vite app shell

**Files:**
- Create: `src/lib/motion.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`

- [ ] **Step 1: Write `src/lib/motion.ts`**

```ts
/**
 * Motion design tokens — Warm/Playful personality.
 *
 * Follows Emil Kowalski's design engineering principles:
 *   - Use custom easing curves (the built-in CSS ones are weak).
 *   - Asymmetric enter/exit: exits are faster than entries.
 *   - Springs for drag/drawer/toast; durations for everything else.
 *   - Match motion to mood: this lib is Warm — slightly slower than Crisp,
 *     mild bounce (0.20-0.25).
 *
 * See: docs/superpowers/specs/2026-05-18-ui-library-design.md §7
 */

export const easing = {
  out:   [0.23, 1, 0.32, 1] as const,    // entering / exiting
  inOut: [0.77, 0, 0.175, 1] as const,   // on-screen movement
};

export const spring = {
  drawer: { type: "spring", duration: 0.5, bounce: 0.25 },
  toast:  { type: "spring", duration: 0.4, bounce: 0.2 },
} as const;

export const duration = {
  press:    0.16,
  tooltip:  0.15,
  tooltipX: 0.10,
  tabs:     0.18,
  dialog:   0.24,
  dialogX:  0.18,
} as const;
```

- [ ] **Step 2: Write `src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 3: Write a smoke-test `src/App.tsx`**

```tsx
export function App() {
  return (
    <main className="min-h-screen bg-surface-1 text-fg p-8">
      <h1 className="text-2xl font-semibold">UI Library Playground</h1>
      <p className="text-fg-muted mt-2">
        Tokens loaded. Run <code>pnpm storybook</code> to see components.
      </p>
    </main>
  );
}
```

- [ ] **Step 4: Verify the app builds**

```bash
pnpm build
```

Expected: build succeeds, prints output to `dist/`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/motion.ts src/main.tsx src/App.tsx
git commit -m "feat: add motion presets and app shell"
```

---

## Phase 2 — Storybook setup (Tasks 7-10)

### Task 7: Storybook config with addons, themes, reduced motion

**Files:**
- Modify: `.storybook/main.ts`
- Modify: `.storybook/preview.ts`
- Delete sample files: `src/stories/*` (created by `storybook init` in Task 1)

- [ ] **Step 1: Replace `.storybook/main.ts`**

```ts
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    "../src/stories/**/*.mdx",
    "../src/stories/**/*.stories.@(ts|tsx)",
    "../src/components/**/*.stories.@(ts|tsx)",
  ],
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-a11y",
    "@storybook/addon-themes",
    "@storybook/addon-interactions",
  ],
  framework: { name: "@storybook/react-vite", options: {} },
  typescript: { reactDocgen: "react-docgen-typescript" },
};

export default config;
```

- [ ] **Step 2: Replace `.storybook/preview.ts`**

```ts
import type { Preview } from "@storybook/react";
import { withThemeByClassName } from "@storybook/addon-themes";
import "../src/styles/global.css";

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    backgrounds: {
      default: "surface-1",
      values: [
        { name: "surface-1", value: "var(--surface-1)" },
        { name: "surface-2", value: "var(--surface-2)" },
      ],
    },
    a11y: { test: "error" },
  },
  globalTypes: {
    reducedMotion: {
      name: "Reduced motion",
      description: "Toggle prefers-reduced-motion media query",
      defaultValue: "no-preference",
      toolbar: {
        icon: "accessibility",
        items: [
          { value: "no-preference", title: "Motion: full" },
          { value: "reduce", title: "Motion: reduced" },
        ],
      },
    },
  },
  decorators: [
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
    }),
    (Story, ctx) => {
      const rm = ctx.globals.reducedMotion;
      document.documentElement.style.setProperty(
        "--storybook-reduced-motion",
        rm === "reduce" ? "1" : "0",
      );
      if (rm === "reduce") {
        document.documentElement.classList.add("force-reduced-motion");
      } else {
        document.documentElement.classList.remove("force-reduced-motion");
      }
      return Story();
    },
  ],
};

export default preview;
```

- [ ] **Step 3: Add `force-reduced-motion` rule to `src/styles/global.css`**

Append to `src/styles/global.css`:

```css
.force-reduced-motion *,
.force-reduced-motion *::before,
.force-reduced-motion *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}
```

- [ ] **Step 4: Remove sample stories created by Storybook init**

```bash
rm -rf src/stories
mkdir -p src/stories
```

- [ ] **Step 5: Run Storybook to verify it boots**

```bash
pnpm storybook
```

Expected: Storybook starts on port 6006 with an empty sidebar (no stories yet — that's OK). Stop with Ctrl-C.

- [ ] **Step 6: Commit**

```bash
git add .storybook src/styles/global.css src/stories
git commit -m "chore(storybook): configure addons, theme toggle, reduced-motion toolbar"
```

---

### Task 8: Welcome + Design Tokens MDX

**Files:**
- Create: `src/stories/Welcome.mdx`
- Create: `src/stories/DesignTokens.mdx`

- [ ] **Step 1: Write `src/stories/Welcome.mdx`**

```mdx
import { Meta } from "@storybook/blocks";

<Meta title="Welcome" />

# UI Component Library

A six-component starter library with a Warm/Playful motion personality.

**Components:** Button, Card, Dialog, Tabs, Tooltip, Toast (Sonner).

**Stack:** React 19, Vite, Tailwind v4, Radix UI, Motion, TypeScript strict.

## Design principles

Every motion decision is intentional. We follow Emil Kowalski's design engineering
philosophy ([animations.dev](https://animations.dev/)):

- Custom easing curves — the built-in CSS easings are weak.
- Asymmetric enter/exit — exits are always faster than entries.
- No `scale(0)` entries — nothing in the real world appears from nothing.
- `transform-origin` matches the trigger — popovers scale from where they came from.
- Never animate keyboard-initiated, high-frequency actions.
- `prefers-reduced-motion` keeps opacity, removes movement.

Toggle the **Reduced motion** dropdown in the toolbar above to see the a11y fallback.

## How to use these components

These are shadcn-style. You don't `pnpm install` this library — you copy components
into your repo:

```bash
npx shadcn add --registry <this-repo>/registry.json button
```

See **Design System → Tokens** for the token model and **Design System → Theming** to
re-theme.
```

- [ ] **Step 2: Write `src/stories/DesignTokens.mdx`**

```mdx
import { Meta } from "@storybook/blocks";

<Meta title="Design System/Tokens" />

# Design Tokens

The library uses a three-layer token system. Components only consume layers 2 and 3.

## Layer 1 — Primitives

Raw values with no meaning. OKLCH color ramps, radii, durations, easings.

<div style={{
  display: "grid",
  gridTemplateColumns: "repeat(10, 1fr)",
  gap: 4,
  marginBottom: 32,
}}>
  {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step) => (
    <div key={step}>
      <div style={{
        height: 48,
        background: `var(--neutral-${step})`,
        borderRadius: 6,
        border: "1px solid var(--border)",
      }} />
      <div style={{ fontSize: 11, marginTop: 4, fontFamily: "ui-monospace, monospace" }}>
        neutral-{step}
      </div>
    </div>
  ))}
</div>

<div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 4, marginBottom: 32 }}>
  {[50, 100, 300, 500, 600, 700].map((step) => (
    <div key={step}>
      <div style={{
        height: 48,
        background: `var(--orange-${step})`,
        borderRadius: 6,
        border: "1px solid var(--border)",
      }} />
      <div style={{ fontSize: 11, marginTop: 4, fontFamily: "ui-monospace, monospace" }}>
        orange-{step}
      </div>
    </div>
  ))}
</div>

## Layer 2 — Semantic

Meaning per theme. Components reference these (`bg-surface-1`, `text-fg`).

<table style={{ width: "100%", fontSize: 13 }}>
  <thead>
    <tr><th align="left">Token</th><th align="left">Light</th><th align="left">Dark</th></tr>
  </thead>
  <tbody>
    {["surface-1","surface-2","fg","fg-muted","border","accent","accent-fg","ring"].map((t) => (
      <tr key={t}>
        <td style={{ fontFamily: "ui-monospace, monospace" }}>--{t}</td>
        <td><div style={{ display: "inline-block", width: 24, height: 24, background: `var(--${t})`, border: "1px solid var(--border)", borderRadius: 4, verticalAlign: "middle" }} /></td>
        <td><div className="dark" style={{ display: "inline-block", width: 24, height: 24, borderRadius: 4 }}><div style={{ width: 24, height: 24, background: `var(--${t})`, border: "1px solid var(--border)", borderRadius: 4 }} /></div></td>
      </tr>
    ))}
  </tbody>
</table>

## Layer 3 — Component tokens

Each component encodes its own variant tokens via CVA. See the source files.
```

- [ ] **Step 3: Run Storybook to verify both stories render**

```bash
pnpm storybook
```

Expected: "Welcome" and "Design System / Tokens" appear in the sidebar. Stop with Ctrl-C.

- [ ] **Step 4: Commit**

```bash
git add src/stories/Welcome.mdx src/stories/DesignTokens.mdx
git commit -m "docs(storybook): add Welcome and DesignTokens MDX stories"
```

---

### Task 9: Motion Principles MDX

**Files:**
- Create: `src/stories/MotionPrinciples.mdx`

- [ ] **Step 1: Write `src/stories/MotionPrinciples.mdx`**

```mdx
import { Meta } from "@storybook/blocks";

<Meta title="Design System/Motion" />

# Motion

Personality: **Warm / Playful**. Slower than Crisp, mild bounce. References: Sonner, Family, Arc.

## Easing curves

<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
  <div>
    <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 12 }}>--ease-out</div>
    <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>cubic-bezier(0.23, 1, 0.32, 1)</div>
    <div style={{ fontSize: 12 }}>Entering and exiting</div>
    <svg viewBox="0 0 100 100" style={{ width: "100%", height: 160, marginTop: 8, background: "var(--surface-2)", borderRadius: 8 }}>
      <path d="M 0 100 C 23 0, 32 32, 100 0" stroke="var(--accent)" strokeWidth="2" fill="none" />
    </svg>
  </div>
  <div>
    <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 12 }}>--ease-in-out</div>
    <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>cubic-bezier(0.77, 0, 0.175, 1)</div>
    <div style={{ fontSize: 12 }}>On-screen movement (tab indicator)</div>
    <svg viewBox="0 0 100 100" style={{ width: "100%", height: 160, marginTop: 8, background: "var(--surface-2)", borderRadius: 8 }}>
      <path d="M 0 100 C 77 100, 17 0, 100 0" stroke="var(--accent)" strokeWidth="2" fill="none" />
    </svg>
  </div>
</div>

## Durations

| Element | Duration | Why |
|---|---|---|
| Button press | 160ms | Instant feedback, interruptible |
| Tooltip open | 150ms | Hover-frequent — kept fast |
| Tooltip close | 100ms | Asymmetric: exits are quicker |
| Tabs indicator | 180ms | Drastically reduced — tens-per-session |
| Dialog open | 240ms | Occasional — can be slightly slower |
| Dialog close | 180ms | Asymmetric exit |

## Springs

Used only where physics makes sense: drag, drawer, toast.

```ts
spring.drawer  // duration 0.5, bounce 0.25
spring.toast   // duration 0.4, bounce 0.20
```

## Reduced motion

All components honor `prefers-reduced-motion: reduce` by dropping transforms and
keeping opacity transitions. Toggle the toolbar in Storybook to verify.
```

- [ ] **Step 2: Commit**

```bash
git add src/stories/MotionPrinciples.mdx
git commit -m "docs(storybook): add Motion Principles story"
```

---

### Task 10: Theming MDX

**Files:**
- Create: `src/stories/Theming.mdx`

- [ ] **Step 1: Write `src/stories/Theming.mdx`**

```mdx
import { Meta } from "@storybook/blocks";

<Meta title="Design System/Theming" />

# Theming

Light + dark out of the box. Re-theme by overriding semantic tokens.

## Toggle

Use the **paintbrush** icon in the Storybook toolbar above. It toggles `class="dark"` on
the document root; semantic tokens scoped to `.dark` take over.

## Re-theme by overriding semantic tokens

Drop a new stylesheet after `semantic.css` that redefines the tokens for your brand:

```css
:root {
  --accent:       oklch(72% 0.16 220);   /* swap to a cool blue */
  --accent-fg:    oklch(98% 0 0);
  --accent-hover: oklch(64% 0.18 220);
  --ring:         var(--accent);
}
```

Every component picks up the new value automatically because they all reference
`bg-accent`, `text-accent-fg`, `ring-ring` — never raw primitives.

## Adding a third brand

Add a scoped class:

```css
.brand-aurora {
  --accent: oklch(70% 0.15 160);
  --accent-fg: oklch(14% 0 0);
}
```

Wrap a region: `<section className="brand-aurora">…</section>`.

## What you cannot re-theme (yet)

- Type scale and font family — set on `html`.
- Motion durations and easings — those are design-system commitments, not theme choices.
- Per-component layout tokens (padding, gap inside `Card`) — change at the variant level.
```

- [ ] **Step 2: Commit**

```bash
git add src/stories/Theming.mdx
git commit -m "docs(storybook): add Theming story"
```

---

## Phase 3 — Components (Tasks 11-16)

### Task 11: Button — variants, component, stories

**Files:**
- Create: `src/components/ui/button/button.variants.ts`
- Create: `src/components/ui/button/Button.tsx`
- Create: `src/components/ui/button/Button.stories.tsx`
- Create: `src/components/ui/button/button.variants.test.ts`

- [ ] **Step 1: Write failing test `src/components/ui/button/button.variants.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button.variants";

describe("buttonVariants", () => {
  it("returns base classes when called with no options", () => {
    const cls = buttonVariants();
    expect(cls).toContain("inline-flex");
    expect(cls).toContain("active:scale-[0.96]");
  });

  it("applies size variant", () => {
    expect(buttonVariants({ size: "sm" })).toContain("h-8");
    expect(buttonVariants({ size: "lg" })).toContain("h-11");
  });

  it("applies shape pill", () => {
    expect(buttonVariants({ shape: "pill" })).toContain("rounded-pill");
  });

  it("applies destructive variant", () => {
    const cls = buttonVariants({ variant: "destructive" });
    expect(cls).toContain("bg-destructive");
  });
});
```

- [ ] **Step 2: Run test — expect failure**

```bash
pnpm vitest run src/components/ui/button/button.variants.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Write `src/components/ui/button/button.variants.ts`**

```ts
import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "font-medium text-sm whitespace-nowrap",
    "transition-[transform,background-color,box-shadow] duration-[160ms]",
    "[transition-timing-function:var(--ease-out)]",
    "active:scale-[0.96]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1",
    "disabled:opacity-50 disabled:pointer-events-none",
    "[@media(hover:hover)and(pointer:fine)]:hover:brightness-[1.05]",
  ],
  {
    variants: {
      variant: {
        default:     "bg-accent text-accent-fg",
        secondary:   "bg-surface-2 text-fg border border-border",
        ghost:       "bg-transparent text-fg [@media(hover:hover)and(pointer:fine)]:hover:bg-surface-2",
        destructive: "bg-destructive text-destructive-fg",
      },
      size: {
        sm: "h-8  px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-11 px-6 text-base",
      },
      shape: {
        rounded: "rounded-md",
        pill:    "rounded-pill",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      shape: "rounded",
    },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
```

- [ ] **Step 4: Run test — expect pass**

```bash
pnpm vitest run src/components/ui/button/button.variants.test.ts
```

Expected: 4 tests pass.

- [ ] **Step 5: Write `src/components/ui/button/Button.tsx`**

```tsx
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { buttonVariants, type ButtonVariants } from "./button.variants";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariants {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, loading, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, shape }), className)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <span
            className="inline-block size-4 rounded-full border-2 border-current border-r-transparent animate-spin"
            aria-hidden
          />
        ) : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
```

- [ ] **Step 6: Write `src/components/ui/button/Button.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within, fn } from "@storybook/test";
import { Button } from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Press feedback uses `scale(0.96)` over 160ms with `--ease-out` (interruptible CSS transition). Hover is gated behind `@media (hover: hover) and (pointer: fine)` to avoid false positives on touch.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["default", "secondary", "ghost", "destructive"] },
    size:    { control: "select", options: ["sm", "md", "lg"] },
    shape:   { control: "select", options: ["rounded", "pill"] },
    loading: { control: "boolean" },
  },
  args: { children: "Continue", onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Delete" } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};

export const Pill: Story = { args: { shape: "pill", children: "Pill button" } };
export const Loading: Story = { args: { loading: true, children: "Saving…" } };

export const ClickInteraction: Story = {
  args: { children: "Click me" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button", { name: /click me/i });
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
```

- [ ] **Step 7: Run Storybook and verify**

```bash
pnpm storybook
```

Visit http://localhost:6006 → Components / Button → click variants. Verify press feedback (scale on click). Stop with Ctrl-C.

- [ ] **Step 8: Commit**

```bash
git add src/components/ui/button
git commit -m "feat(button): add Button component with variants and stories"
```

---

### Task 12: Card

**Files:**
- Create: `src/components/ui/card/card.variants.ts`
- Create: `src/components/ui/card/Card.tsx`
- Create: `src/components/ui/card/Card.stories.tsx`

- [ ] **Step 1: Write `src/components/ui/card/card.variants.ts`**

```ts
import { cva, type VariantProps } from "class-variance-authority";

export const cardVariants = cva(
  [
    "bg-surface-1 text-fg border border-border rounded-lg",
    "transition-[transform,box-shadow] duration-200 ease-out",
  ],
  {
    variants: {
      padding: {
        sm: "p-3",
        md: "p-5",
        lg: "p-7",
      },
      interactive: {
        true: [
          "cursor-pointer",
          "[@media(hover:hover)and(pointer:fine)]:hover:-translate-y-0.5",
          "[@media(hover:hover)and(pointer:fine)]:hover:shadow-md",
          "active:translate-y-0 active:scale-[0.99] active:duration-100",
        ],
        false: "",
      },
    },
    defaultVariants: { padding: "md", interactive: false },
  },
);

export type CardVariants = VariantProps<typeof cardVariants>;
```

- [ ] **Step 2: Write `src/components/ui/card/Card.tsx`**

```tsx
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { cardVariants, type CardVariants } from "./card.variants";

export interface CardProps extends HTMLAttributes<HTMLDivElement>, CardVariants {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, padding, interactive, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ padding, interactive }), className)}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export const CardHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-3 flex flex-col gap-1", className)} {...props} />
);

export const CardTitle = ({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("font-semibold text-base leading-tight", className)} {...props} />
);

export const CardDescription = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-sm text-fg-muted", className)} {...props} />
);

export const CardBody = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("text-sm", className)} {...props} />
);

export const CardFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-4 flex items-center justify-end gap-2", className)} {...props} />
);
```

- [ ] **Step 3: Write `src/components/ui/card/Card.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { Card, CardHeader, CardTitle, CardDescription, CardBody, CardFooter } from "./Card";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Static container. When `interactive`, a subtle lift on hover (`-translate-y-0.5` + shadow swap, 200ms) and a 0.99 press scale signal it's clickable. Hover effects are gated behind `@media (hover: hover) and (pointer: fine)`.",
      },
    },
  },
  argTypes: {
    padding: { control: "select", options: ["sm", "md", "lg"] },
    interactive: { control: "boolean" },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle>Onboarding</CardTitle>
        <CardDescription>Finish setting up your workspace.</CardDescription>
      </CardHeader>
      <CardBody>
        Two short steps. Should take less than a minute.
      </CardBody>
      <CardFooter>
        <Button variant="ghost">Later</Button>
        <Button>Continue</Button>
      </CardFooter>
    </Card>
  ),
};

export const Interactive: Story = {
  args: { interactive: true },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardTitle>Clickable card</CardTitle>
      <CardDescription>Hover and press me.</CardDescription>
    </Card>
  ),
};

export const Paddings: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-3">
      <Card padding="sm">sm</Card>
      <Card padding="md">md</Card>
      <Card padding="lg">lg</Card>
    </div>
  ),
};
```

- [ ] **Step 4: Verify in Storybook**

```bash
pnpm storybook
```

Visit Components / Card → flip themes, hover Interactive variant. Stop with Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/card
git commit -m "feat(card): add Card with header/body/footer subcomponents"
```

---

### Task 13: Tooltip

**Files:**
- Create: `src/components/ui/tooltip/tooltip.variants.ts`
- Create: `src/components/ui/tooltip/Tooltip.tsx`
- Create: `src/components/ui/tooltip/Tooltip.stories.tsx`

- [ ] **Step 1: Write `src/components/ui/tooltip/tooltip.variants.ts`**

```ts
import { cva, type VariantProps } from "class-variance-authority";

export const tooltipContentVariants = cva(
  [
    "z-50 max-w-xs",
    "rounded-md bg-surface-2 text-fg text-xs",
    "px-2 py-1 shadow-md border border-border",
    "origin-[var(--radix-tooltip-content-transform-origin)]",
    "data-[state=delayed-open]:animate-in data-[state=closed]:animate-out",
    "data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-[0.97]",
    "data-[state=closed]:fade-out-0  data-[state=closed]:zoom-out-[0.97]",
    "[--duration-open:150ms] [--duration-close:100ms]",
    "[animation-duration:var(--duration-open)] [animation-timing-function:var(--ease-out)]",
    "data-[state=closed]:[animation-duration:var(--duration-close)]",
  ],
  {
    variants: {
      side: {
        top: "", right: "", bottom: "", left: "",
      },
    },
    defaultVariants: { side: "top" },
  },
);

export type TooltipContentVariants = VariantProps<typeof tooltipContentVariants>;
```

- [ ] **Step 2: Write `src/components/ui/tooltip/Tooltip.tsx`**

```tsx
import {
  Provider as RadixProvider,
  Root as RadixRoot,
  Trigger as RadixTrigger,
  Portal as RadixPortal,
  Content as RadixContent,
} from "@radix-ui/react-tooltip";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { tooltipContentVariants, type TooltipContentVariants } from "./tooltip.variants";

/**
 * Skip-delay default of 300ms — once a tooltip is open, hovering adjacent
 * tooltips opens them instantly with no animation (Emil's principle).
 */
export function TooltipProvider({
  children,
  delayDuration = 250,
  skipDelayDuration = 300,
}: {
  children: ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
}) {
  return (
    <RadixProvider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration}>
      {children}
    </RadixProvider>
  );
}

export const Tooltip = RadixRoot;
export const TooltipTrigger = RadixTrigger;

type ContentProps = ComponentPropsWithoutRef<typeof RadixContent> &
  TooltipContentVariants;

export const TooltipContent = forwardRef<
  ElementRef<typeof RadixContent>,
  ContentProps
>(({ className, side = "top", sideOffset = 6, children, ...props }, ref) => (
  <RadixPortal>
    <RadixContent
      ref={ref}
      side={side}
      sideOffset={sideOffset}
      className={cn(tooltipContentVariants({ side }), className)}
      {...props}
    >
      {children}
    </RadixContent>
  </RadixPortal>
));
TooltipContent.displayName = "TooltipContent";
```

- [ ] **Step 3: Add `tailwindcss-animate` for `animate-in` utilities**

```bash
pnpm add -D tailwindcss-animate
```

Then prepend to `src/styles/global.css` (right after `@import "tailwindcss";`):

```css
@plugin "tailwindcss-animate";
```

- [ ] **Step 4: Write `src/components/ui/tooltip/Tooltip.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within, waitFor } from "@storybook/test";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./Tooltip";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          "Open: opacity 0→1 + scale(0.97)→1 over 150ms with `--ease-out`. Close: 100ms (asymmetric exit). `transform-origin` scales from the trigger via Radix's `--radix-tooltip-content-transform-origin`. Subsequent tooltips within 300ms skip the animation.",
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="p-12 flex items-center justify-center gap-3">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary">Hover me</Button>
      </TooltipTrigger>
      <TooltipContent>Tooltip content</TooltipContent>
    </Tooltip>
  ),
};

export const Sides: Story = {
  render: () => (
    <>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="secondary">{side}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>From {side}</TooltipContent>
        </Tooltip>
      ))}
    </>
  ),
};

export const HoverInteraction: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary">Trigger</Button>
      </TooltipTrigger>
      <TooltipContent>I appeared</TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /trigger/i });
    await userEvent.hover(trigger);
    await waitFor(
      async () => {
        await expect(document.body.querySelector("[role='tooltip']")).toBeInTheDocument();
      },
      { timeout: 1000 },
    );
  },
};
```

- [ ] **Step 5: Verify in Storybook**

```bash
pnpm storybook
```

Hover triggers, verify scale-from-trigger origin (not center). Stop with Ctrl-C.

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/tooltip src/styles/global.css package.json pnpm-lock.yaml
git commit -m "feat(tooltip): add Tooltip with origin-aware scale and skip-delay"
```

---

### Task 14: Tabs (with optional clip-path color transition)

**Files:**
- Create: `src/components/ui/tabs/tabs.variants.ts`
- Create: `src/components/ui/tabs/Tabs.tsx`
- Create: `src/components/ui/tabs/Tabs.stories.tsx`

- [ ] **Step 1: Write `src/components/ui/tabs/tabs.variants.ts`**

```ts
import { cva, type VariantProps } from "class-variance-authority";

export const tabsListVariants = cva(
  "relative inline-flex items-center gap-1 rounded-md bg-surface-2 p-1",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical:   "flex-col items-stretch",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export const tabsTriggerVariants = cva(
  [
    "relative z-10 inline-flex items-center justify-center",
    "px-3 py-1.5 text-sm font-medium text-fg-muted",
    "rounded-md transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "data-[state=active]:text-fg",
  ],
);

export type TabsListVariants = VariantProps<typeof tabsListVariants>;
```

- [ ] **Step 2: Write `src/components/ui/tabs/Tabs.tsx`**

```tsx
import {
  Root as RadixRoot,
  List as RadixList,
  Trigger as RadixTrigger,
  Content as RadixContent,
} from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ElementRef,
} from "react";
import { cn } from "@/lib/cn";
import { duration, easing } from "@/lib/motion";
import { tabsListVariants, tabsTriggerVariants, type TabsListVariants } from "./tabs.variants";

/**
 * `crispActiveText` enables Emil's clip-path color-transition technique:
 * duplicate the tab labels, render an "active-colored" copy clipped behind the
 * indicator, animate the clip on tab change. Off by default — adds a second
 * pass of DOM but produces a seamless color transition that timed individual
 * color transitions can never match.
 */
type TabsCtx = { value: string; crispActiveText: boolean; layoutId: string };
const TabsContext = createContext<TabsCtx | null>(null);

export interface TabsProps extends ComponentPropsWithoutRef<typeof RadixRoot> {
  crispActiveText?: boolean;
}

export const Tabs = forwardRef<ElementRef<typeof RadixRoot>, TabsProps>(
  ({ defaultValue, value: controlledValue, onValueChange, crispActiveText = false, children, ...props }, ref) => {
    const layoutId = useId();
    const [internal, setInternal] = useState(defaultValue ?? "");
    const value = controlledValue ?? internal;

    return (
      <TabsContext.Provider value={{ value, crispActiveText, layoutId }}>
        <RadixRoot
          ref={ref}
          value={value}
          onValueChange={(v) => {
            setInternal(v);
            onValueChange?.(v);
          }}
          {...props}
        >
          {children}
        </RadixRoot>
      </TabsContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

export const TabsList = forwardRef<
  ElementRef<typeof RadixList>,
  ComponentPropsWithoutRef<typeof RadixList> & TabsListVariants
>(({ className, orientation, ...props }, ref) => (
  <RadixList
    ref={ref}
    className={cn(tabsListVariants({ orientation }), className)}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export interface TabsTriggerProps
  extends ComponentPropsWithoutRef<typeof RadixTrigger> {}

export const TabsTrigger = forwardRef<
  ElementRef<typeof RadixTrigger>,
  TabsTriggerProps
>(({ className, value, children, ...props }, ref) => {
  const ctx = useContext(TabsContext);
  const isActive = ctx?.value === value;

  return (
    <RadixTrigger
      ref={ref}
      value={value}
      className={cn(tabsTriggerVariants(), "relative", className)}
      {...props}
    >
      {isActive ? (
        <motion.span
          layoutId={ctx?.layoutId ?? "tabs-indicator"}
          className="absolute inset-0 rounded-md bg-surface-1 shadow-sm"
          transition={{ duration: duration.tabs, ease: easing.inOut as unknown as number[] }}
        />
      ) : null}

      <span className={cn("relative z-10", isActive && "text-fg")}>
        {children}
      </span>

      {ctx?.crispActiveText && isActive ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 grid place-items-center font-medium text-accent"
          style={{ clipPath: "inset(0 0 0 0)" }}
        >
          {children}
        </span>
      ) : null}
    </RadixTrigger>
  );
});
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = forwardRef<
  ElementRef<typeof RadixContent>,
  ComponentPropsWithoutRef<typeof RadixContent>
>(({ className, ...props }, ref) => (
  <RadixContent
    ref={ref}
    className={cn(
      "mt-3 text-sm",
      "data-[state=inactive]:hidden",
      "data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:duration-150",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
```

- [ ] **Step 3: Write `src/components/ui/tabs/Tabs.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          "Indicator animates via Motion `layoutId` over 180ms with `--ease-in-out` (on-screen movement). Content swaps via opacity-only 150ms. Drastically reduced timing because tabs are clicked tens of times per session — short and snappy is the right scale.",
      },
    },
  },
  argTypes: {
    crispActiveText: { control: "boolean" },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleTabs = (
  <>
    <TabsList>
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="settings">Settings</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">Overview panel.</TabsContent>
    <TabsContent value="activity">Activity panel.</TabsContent>
    <TabsContent value="settings">Settings panel.</TabsContent>
  </>
);

export const Default: Story = {
  render: (args) => <Tabs defaultValue="overview" {...args}>{sampleTabs}</Tabs>,
};

export const WithCrispActiveText: Story = {
  args: { crispActiveText: true },
  render: (args) => <Tabs defaultValue="overview" {...args}>{sampleTabs}</Tabs>,
};

export const SwitchInteraction: Story = {
  render: () => <Tabs defaultValue="overview">{sampleTabs}</Tabs>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /activity/i }));
    await expect(canvas.getByText("Activity panel.")).toBeInTheDocument();
  },
};
```

- [ ] **Step 4: Verify in Storybook**

```bash
pnpm storybook
```

Click between tabs — indicator should slide. Toggle `crispActiveText`. Stop with Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/tabs
git commit -m "feat(tabs): add Tabs with layoutId indicator and crispActiveText option"
```

---

### Task 15: Dialog

**Files:**
- Create: `src/components/ui/dialog/dialog.variants.ts`
- Create: `src/components/ui/dialog/Dialog.tsx`
- Create: `src/components/ui/dialog/Dialog.stories.tsx`

- [ ] **Step 1: Write `src/components/ui/dialog/dialog.variants.ts`**

```ts
import { cva, type VariantProps } from "class-variance-authority";

export const dialogContentVariants = cva(
  [
    "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
    "w-full bg-surface-1 text-fg border border-border rounded-lg shadow-xl",
    "p-6",
    "origin-center",
    "data-[state=open]:animate-in data-[state=closed]:animate-out",
    "data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.96]",
    "data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.96]",
    "[--duration-open:240ms] [--duration-close:180ms]",
    "[animation-duration:var(--duration-open)] [animation-timing-function:var(--ease-out)]",
    "data-[state=closed]:[animation-duration:var(--duration-close)]",
  ],
  {
    variants: {
      size: {
        sm:   "max-w-sm",
        md:   "max-w-md",
        lg:   "max-w-lg",
        full: "max-w-[calc(100vw-2rem)]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type DialogContentVariants = VariantProps<typeof dialogContentVariants>;
```

- [ ] **Step 2: Write `src/components/ui/dialog/Dialog.tsx`**

```tsx
import {
  Root as RadixRoot,
  Trigger as RadixTrigger,
  Portal as RadixPortal,
  Overlay as RadixOverlay,
  Content as RadixContent,
  Title as RadixTitle,
  Description as RadixDescription,
  Close as RadixClose,
} from "@radix-ui/react-dialog";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { dialogContentVariants, type DialogContentVariants } from "./dialog.variants";

export const Dialog = RadixRoot;
export const DialogTrigger = RadixTrigger;
export const DialogClose = RadixClose;

export const DialogOverlay = forwardRef<
  ElementRef<typeof RadixOverlay>,
  ComponentPropsWithoutRef<typeof RadixOverlay>
>(({ className, ...props }, ref) => (
  <RadixOverlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-40 bg-black/40 backdrop-blur-sm",
      "data-[state=open]:animate-in data-[state=open]:fade-in-0",
      "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
      "[animation-duration:200ms]",
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = "DialogOverlay";

export interface DialogContentProps
  extends ComponentPropsWithoutRef<typeof RadixContent>,
    DialogContentVariants {}

export const DialogContent = forwardRef<
  ElementRef<typeof RadixContent>,
  DialogContentProps
>(({ className, size, children, ...props }, ref) => (
  <RadixPortal>
    <DialogOverlay />
    <RadixContent
      ref={ref}
      className={cn(dialogContentVariants({ size }), className)}
      {...props}
    >
      {children}
    </RadixContent>
  </RadixPortal>
));
DialogContent.displayName = "DialogContent";

export const DialogHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mb-4 flex flex-col gap-1", className)} {...props} />
);

export const DialogTitle = forwardRef<
  ElementRef<typeof RadixTitle>,
  ComponentPropsWithoutRef<typeof RadixTitle>
>(({ className, ...props }, ref) => (
  <RadixTitle ref={ref} className={cn("text-lg font-semibold", className)} {...props} />
));
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = forwardRef<
  ElementRef<typeof RadixDescription>,
  ComponentPropsWithoutRef<typeof RadixDescription>
>(({ className, ...props }, ref) => (
  <RadixDescription
    ref={ref}
    className={cn("text-sm text-fg-muted", className)}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";

export const DialogFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
    {...props}
  />
);
```

- [ ] **Step 3: Write `src/components/ui/dialog/Dialog.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DialogClose,
} from "./Dialog";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  parameters: {
    docs: {
      description: {
        component:
          "Open: scale(0.96)→1 + opacity 0→1 over 240ms with `--ease-out`. Close: 180ms (asymmetric). `transform-origin: center` — modals are not anchored to a trigger (Emil's modal exception).",
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            This will move three projects to the archive. You can restore them within 30 days.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <Button variant="destructive">Archive</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SmallSize: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Small</Button></DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Quick prompt</DialogTitle>
          <DialogDescription>A tight modal.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button>OK</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const OpenCloseInteraction: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button>Trigger</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hello</DialogTitle>
          <DialogDescription>Hi.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button>Close</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /trigger/i }));
    const dialog = await within(document.body).findByRole("dialog");
    await expect(dialog).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: /close/i }));
    await expect(within(document.body).queryByRole("dialog")).not.toBeInTheDocument();
  },
};
```

- [ ] **Step 4: Verify in Storybook**

```bash
pnpm storybook
```

Open dialogs, verify backdrop fade and content scale-from-center. Press Esc to close. Stop with Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/dialog
git commit -m "feat(dialog): add Dialog with asymmetric enter/exit timing"
```

---

### Task 16: Toast (Sonner wrapper)

**Files:**
- Create: `src/components/ui/toast/Toaster.tsx`
- Create: `src/components/ui/toast/toast.ts`
- Create: `src/components/ui/toast/Toast.stories.tsx`

- [ ] **Step 1: Write `src/components/ui/toast/Toaster.tsx`**

```tsx
import { Toaster as SonnerToaster } from "sonner";
import { useEffect, useState } from "react";

/**
 * Wraps Sonner with our token system. Sonner already implements every
 * Emil principle relevant to a toast: springs on drag, velocity-based
 * dismissal, pause on tab hide, gap-fill pseudo-elements for stacked hover.
 * Our job is theme alignment, not reinvention.
 */
export interface ToasterProps {
  position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
  richColors?: boolean;
  closeButton?: boolean;
  expand?: boolean;
}

function useResolvedTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

export function Toaster({
  position = "bottom-right",
  richColors = true,
  closeButton = false,
  expand = false,
}: ToasterProps) {
  const theme = useResolvedTheme();

  return (
    <SonnerToaster
      theme={theme}
      position={position}
      richColors={richColors}
      closeButton={closeButton}
      expand={expand}
      toastOptions={{
        style: {
          background: "var(--surface-1)",
          color: "var(--fg)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
        },
      }}
    />
  );
}
```

- [ ] **Step 2: Write `src/components/ui/toast/toast.ts`**

```ts
import { toast as sonnerToast } from "sonner";

export const toast = sonnerToast;
export type { ExternalToast } from "sonner";
```

- [ ] **Step 3: Write `src/components/ui/toast/Toast.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within, waitFor } from "@storybook/test";
import { Toaster } from "./Toaster";
import { toast } from "./toast";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Toast",
  component: Toaster,
  parameters: {
    docs: {
      description: {
        component:
          "Wraps Sonner. Springs on drag, velocity-based swipe dismissal, transitions (not keyframes) for stacking so toasts retarget smoothly when added rapidly. We provide theme/token wiring; Sonner provides every motion behavior.",
      },
    },
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  render: () => (
    <Button onClick={() => toast.success("Saved")}>Trigger success</Button>
  ),
};

export const Error: Story = {
  render: () => (
    <Button onClick={() => toast.error("Could not save")}>Trigger error</Button>
  ),
};

export const Promise: Story = {
  render: () => (
    <Button
      onClick={() =>
        toast.promise(new Promise<{ name: string }>((res) => setTimeout(() => res({ name: "Project" }), 800)), {
          loading: "Saving…",
          success: (d) => `${d.name} saved`,
          error: "Save failed",
        })
      }
    >
      Trigger promise
    </Button>
  ),
};

export const TriggerInteraction: Story = {
  render: () => (
    <Button onClick={() => toast("Hi from interaction test")}>Show toast</Button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /show toast/i }));
    await waitFor(async () => {
      await expect(within(document.body).getByText(/hi from interaction test/i)).toBeInTheDocument();
    });
  },
};
```

- [ ] **Step 4: Verify in Storybook**

```bash
pnpm storybook
```

Trigger each toast variant. Try dragging a toast to swipe-dismiss. Toggle dark mode — verify token-driven theming applies. Stop with Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/toast
git commit -m "feat(toast): wrap Sonner with token-aligned Toaster"
```

---

## Phase 4 — Composition, CI, distribution (Tasks 17-20)

### Task 17: Form Dialog pattern story

**Files:**
- Create: `src/stories/patterns/FormDialog.stories.tsx`

- [ ] **Step 1: Write `src/stories/patterns/FormDialog.stories.tsx`**

```tsx
import type { Meta, StoryObj } from "@storybook/react";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DialogClose,
} from "@/components/ui/dialog/Dialog";
import { Button } from "@/components/ui/button/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/card/Card";

const meta = {
  title: "Patterns/Form Dialog",
  parameters: {
    docs: {
      description: {
        component:
          "Composition example: an interactive Card opens a Dialog containing a form. Demonstrates how Button, Card, and Dialog combine without extra glue code.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Card interactive className="max-w-sm cursor-pointer">
          <CardTitle>Invite teammate</CardTitle>
          <CardDescription>Click to open the invite form.</CardDescription>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite teammate</DialogTitle>
          <DialogDescription>They'll get an email with a join link.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => { e.preventDefault(); }}
          className="flex flex-col gap-3"
        >
          <label className="text-sm">
            Email
            <input
              type="email"
              required
              className="mt-1 block w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="name@example.com"
            />
          </label>
        </form>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <Button>Send invite</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
```

- [ ] **Step 2: Commit**

```bash
git add src/stories/patterns
git commit -m "docs(storybook): add Form Dialog composition pattern"
```

---

### Task 18: Storybook test-runner + Husky pre-commit + CI workflow

**Files:**
- Create: `.husky/pre-commit`
- Modify: `package.json` (add `lint-staged` config)
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Initialize Husky**

```bash
pnpm husky init
```

Expected: `.husky/pre-commit` created with `pnpm test`.

- [ ] **Step 2: Replace `.husky/pre-commit`**

```bash
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

pnpm lint-staged
```

Make it executable:

```bash
chmod +x .husky/pre-commit
```

- [ ] **Step 3: Add `lint-staged` config to `package.json`**

Append to `package.json` (after `scripts`):

```json
"lint-staged": {
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{css,mdx,json,md}": ["prettier --write"]
}
```

- [ ] **Step 4: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push: { branches: [main] }
  pull_request: { branches: [main] }

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: 9 }
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm build-storybook --quiet
      - run: |
          pnpm dlx concurrently -k -s first -n "SB,TEST" \
            "pnpm dlx http-server storybook-static --port 6006 --silent" \
            "pnpm dlx wait-on tcp:6006 && pnpm test:storybook"
```

- [ ] **Step 5: Verify pre-commit locally**

Make a trivial edit, run `git add` + `git commit` and confirm `lint-staged` runs.

```bash
echo "" >> README.md
git add README.md
git commit -m "test: verify pre-commit hook"
```

Expected: `lint-staged` runs and the commit succeeds. (If `README.md` doesn't exist yet, skip this step — it gets created in Task 20.)

- [ ] **Step 6: Commit**

```bash
git add .husky/pre-commit package.json .github/workflows/ci.yml
git commit -m "ci: add husky, lint-staged, and GitHub Actions workflow"
```

---

### Task 19: registry.json

**Files:**
- Create: `registry.json`

- [ ] **Step 1: Write `registry.json`**

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "warm-ui",
  "homepage": "https://example.com/warm-ui",
  "items": [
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
      "name": "cn",
      "type": "registry:lib",
      "dependencies": ["clsx", "tailwind-merge"],
      "files": [
        { "path": "src/lib/cn.ts", "type": "registry:lib" }
      ]
    },
    {
      "name": "button",
      "type": "registry:ui",
      "dependencies": ["class-variance-authority", "clsx", "tailwind-merge"],
      "registryDependencies": ["cn", "tokens"],
      "files": [
        { "path": "src/components/ui/button/Button.tsx",          "type": "registry:ui" },
        { "path": "src/components/ui/button/button.variants.ts",  "type": "registry:ui" }
      ]
    },
    {
      "name": "card",
      "type": "registry:ui",
      "dependencies": ["class-variance-authority", "clsx", "tailwind-merge"],
      "registryDependencies": ["cn", "tokens"],
      "files": [
        { "path": "src/components/ui/card/Card.tsx",         "type": "registry:ui" },
        { "path": "src/components/ui/card/card.variants.ts", "type": "registry:ui" }
      ]
    },
    {
      "name": "tooltip",
      "type": "registry:ui",
      "dependencies": ["@radix-ui/react-tooltip", "class-variance-authority", "clsx", "tailwind-merge", "tailwindcss-animate"],
      "registryDependencies": ["cn", "tokens"],
      "files": [
        { "path": "src/components/ui/tooltip/Tooltip.tsx",          "type": "registry:ui" },
        { "path": "src/components/ui/tooltip/tooltip.variants.ts",  "type": "registry:ui" }
      ]
    },
    {
      "name": "tabs",
      "type": "registry:ui",
      "dependencies": ["@radix-ui/react-tabs", "motion", "class-variance-authority", "clsx", "tailwind-merge", "tailwindcss-animate"],
      "registryDependencies": ["cn", "motion", "tokens"],
      "files": [
        { "path": "src/components/ui/tabs/Tabs.tsx",         "type": "registry:ui" },
        { "path": "src/components/ui/tabs/tabs.variants.ts", "type": "registry:ui" }
      ]
    },
    {
      "name": "dialog",
      "type": "registry:ui",
      "dependencies": ["@radix-ui/react-dialog", "class-variance-authority", "clsx", "tailwind-merge", "tailwindcss-animate"],
      "registryDependencies": ["cn", "tokens"],
      "files": [
        { "path": "src/components/ui/dialog/Dialog.tsx",         "type": "registry:ui" },
        { "path": "src/components/ui/dialog/dialog.variants.ts", "type": "registry:ui" }
      ]
    },
    {
      "name": "toast",
      "type": "registry:ui",
      "dependencies": ["sonner"],
      "registryDependencies": ["tokens"],
      "files": [
        { "path": "src/components/ui/toast/Toaster.tsx", "type": "registry:ui" },
        { "path": "src/components/ui/toast/toast.ts",    "type": "registry:ui" }
      ]
    }
  ]
}
```

- [ ] **Step 2: Commit**

```bash
git add registry.json
git commit -m "feat(registry): publish shadcn-style component registry"
```

---

### Task 20: README + final verification

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write `README.md`**

```markdown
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

| Script | Purpose |
|---|---|
| `pnpm dev` | Vite playground |
| `pnpm storybook` | Component demo + docs |
| `pnpm test` | Vitest unit tests |
| `pnpm test:storybook` | Storybook interaction + axe a11y tests |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |
| `pnpm build` | Production build (Vite playground) |
| `pnpm build-storybook` | Static Storybook site |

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
```

- [ ] **Step 2: Final verification — run everything**

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm build-storybook
```

Expected: all five pass with zero errors. Storybook builds to `storybook-static/`.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README"
```

- [ ] **Step 4: Tag v0.1.0**

```bash
git tag v0.1.0
```

---

## Spec coverage check

| Spec section | Tasks |
|---|---|
| §1 Goal — six components + design system | Tasks 4-6, 11-16 |
| §2 Non-goals — none implemented | (deferred — confirmed) |
| §3 Stack | Tasks 1-3, 7 |
| §4 Architecture — single-package + Storybook | Tasks 1-3 |
| §5 File layout | All tasks (one file per task region) |
| §6 Design token system | Task 4 |
| §7 Motion specifications (Button/Card/Dialog/Tabs/Tooltip/Toast) | Tasks 11-16 |
| §8 Distribution via registry.json | Task 19 |
| §9 Storybook structure (sidebar, toolbars, addons) | Tasks 7-10, per-component stories |
| §10 Accessibility (Radix, a11y addon, reduced motion) | Task 7 (reduced-motion toggle), per-component (a11y in every story), Task 18 (test-runner in CI) |
| §11 Testing strategy (Vitest, play(), axe, test-runner) | Tasks 5, 11 (variants test), 11-16 (play tests), 18 (CI) |
| §12 Open questions | Deferred per spec |
| §13 References | Linked in Welcome and README |
