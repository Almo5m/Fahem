import { beforeEach, describe, expect, it } from "vitest";
import { allow, resetRateLimits } from "@/lib/rate-limit";

beforeEach(resetRateLimits);

describe("rate limit", () => {
  it("blocks after the limit inside the window", () => {
    for (let i = 0; i < 3; i += 1) expect(allow("a", 3, 1000, i)).toBe(true);
    expect(allow("a", 3, 1000, 10)).toBe(false);
  });
  it("lets requests through again once the window has passed", () => {
    for (let i = 0; i < 3; i += 1) allow("a", 3, 1000, i);
    expect(allow("a", 3, 1000, 1500)).toBe(true);
  });
  it("keeps keys separate", () => {
    for (let i = 0; i < 3; i += 1) allow("a", 3, 1000, i);
    expect(allow("b", 3, 1000, 5)).toBe(true);
  });
  it("does not count blocked attempts as extending the block", () => {
    for (let i = 0; i < 2; i += 1) allow("a", 2, 1000, i);
    for (let i = 0; i < 5; i += 1) expect(allow("a", 2, 1000, 500 + i)).toBe(false);
    expect(allow("a", 2, 1000, 1100)).toBe(true);
  });
});
