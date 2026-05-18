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
        top: "",
        right: "",
        bottom: "",
        left: "",
      },
    },
    defaultVariants: { side: "top" },
  },
);

export type TooltipContentVariants = VariantProps<typeof tooltipContentVariants>;
