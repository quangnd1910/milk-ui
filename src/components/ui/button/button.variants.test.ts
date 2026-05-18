import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button.variants";

describe("buttonVariants", () => {
  it("returns base classes when called with no options", () => {
    const cls = buttonVariants();
    expect(cls).toContain("inline-flex");
    expect(cls).toContain("active:scale-[0.96]");
  });

  it("applies size variant", () => {
    expect(buttonVariants({ size: "sm" })).toContain("h-8");
    expect(buttonVariants({ size: "lg" })).toContain("h-11");
  });

  it("applies shape pill", () => {
    expect(buttonVariants({ shape: "pill" })).toContain("rounded-pill");
  });

  it("applies destructive variant", () => {
    const cls = buttonVariants({ variant: "destructive" });
    expect(cls).toContain("bg-destructive");
  });
});
