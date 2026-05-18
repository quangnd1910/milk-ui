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
