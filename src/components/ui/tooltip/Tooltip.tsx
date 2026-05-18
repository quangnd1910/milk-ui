import {
  Provider as RadixProvider,
  Root as RadixRoot,
  Trigger as RadixTrigger,
  Portal as RadixPortal,
  Content as RadixContent,
} from "@radix-ui/react-tooltip";
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import {
  tooltipContentVariants,
  type TooltipContentVariants,
} from "./tooltip.variants";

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
    <RadixProvider
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
    >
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
