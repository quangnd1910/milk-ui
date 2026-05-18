import type { Preview } from "@storybook/react-vite";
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
      description: "Toggle prefers-reduced-motion behavior",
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
