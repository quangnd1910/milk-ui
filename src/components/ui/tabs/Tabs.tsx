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
