import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins truthy class names", () => {
    const condition = false as boolean;
    expect(cn("a", "b", condition && "c", "d")).toBe("a b d");
  });

  it("merges conflicting tailwind classes — later wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("ignores null/undefined values", () => {
    expect(cn("a", null, undefined, "b")).toBe("a b");
  });
});
