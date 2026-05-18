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
