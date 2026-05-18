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
