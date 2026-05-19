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
