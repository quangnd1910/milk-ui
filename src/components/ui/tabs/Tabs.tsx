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
 * `crispActiveText` highlights the active tab label in the accent color via an
 * aria-hidden overlay. It's off by default to keep tabs neutral.
 *
 * v0.1 ships a SIMPLIFIED static version — the overlay is always fully visible
 * on the active tab, so what you see is essentially `text-accent` on active.
 *
 * v0.2 (planned): animate the clip-path in sync with the indicator's
 * Motion layout transition so the accent color sweeps across the label as the
 * indicator moves — that's the full Emil Kowalski clip-path technique
 * (https://animations.dev/). For now we get the color contrast without the
 * sweep.
 */
type TabsCtx = { value: string; crispActiveText: boolean; layoutId: string };
const TabsContext = createContext<TabsCtx | null>(null);

export interface TabsProps extends ComponentPropsWithoutRef<typeof RadixRoot> {
  crispActiveText?: boolean;
}

export const Tabs = forwardRef<ElementRef<typeof RadixRoot>, TabsProps>(
  (
    {
      defaultValue,
      value: controlledValue,
      onValueChange,
      crispActiveText = false,
      children,
      ...props
    },
    ref,
  ) => {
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
  <RadixList ref={ref} className={cn(tabsListVariants({ orientation }), className)} {...props} />
));
TabsList.displayName = "TabsList";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof RadixTrigger> {}

export const TabsTrigger = forwardRef<ElementRef<typeof RadixTrigger>, TabsTriggerProps>(
  ({ className, value, children, ...props }, ref) => {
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
            className="bg-surface-1 absolute inset-0 rounded-md shadow-sm"
            transition={{
              duration: duration.tabs,
              ease: easing.inOut as unknown as [number, number, number, number],
            }}
          />
        ) : null}

        <span className={cn("relative z-10", isActive && "text-fg")}>{children}</span>

        {ctx?.crispActiveText && isActive ? (
          <span
            aria-hidden
            className="text-accent pointer-events-none absolute inset-0 z-20 grid place-items-center font-medium"
            style={{ clipPath: "inset(0 0 0 0)" }}
          >
            {children}
          </span>
        ) : null}
      </RadixTrigger>
    );
  },
);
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
