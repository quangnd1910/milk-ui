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
