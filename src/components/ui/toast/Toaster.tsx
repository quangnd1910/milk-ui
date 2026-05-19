import { Toaster as SonnerToaster } from "sonner";
import { useEffect, useState } from "react";

/**
 * Wraps Sonner with our token system. Sonner already implements every
 * Emil principle relevant to a toast: springs on drag, velocity-based
 * dismissal, pause on tab hide, gap-fill pseudo-elements for stacked hover.
 * Our job is theme alignment, not reinvention.
 */
export interface ToasterProps {
  position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
  richColors?: boolean;
  closeButton?: boolean;
  expand?: boolean;
}

function useResolvedTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return theme;
}

export function Toaster({
  position = "bottom-right",
  richColors = true,
  closeButton = false,
  expand = false,
}: ToasterProps) {
  const theme = useResolvedTheme();

  return (
    <SonnerToaster
      theme={theme}
      position={position}
      richColors={richColors}
      closeButton={closeButton}
      expand={expand}
      toastOptions={{
        style: {
          background: "var(--surface-1)",
          color: "var(--fg)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
        },
      }}
    />
  );
}
