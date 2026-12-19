import { describe, expect, it } from "vitest";
import { normalizePhone } from "@/lib/phone";
import { safeNext } from "@/lib/safe-next";

describe("safeNext", () => {
  it("allows same-site paths", () => {
    expect(safeNext("/today")).toBe("/today");
    expect(safeNext("/admin/words?unit=a1-01")).toBe("/admin/words?unit=a1-01");
  });

  it("falls back for external or tricky targets", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "today", "", null, undefined, "/ok\nSet-Cookie: x"]) {
      expect(safeNext(bad as string | null | undefined)).toBe("/");
    }
  });

  it("uses the given fallback", () => {
    expect(safeNext("//x", "/today")).toBe("/today");
  });
});

describe("normalizePhone", () => {
  it("normalizes Egyptian mobile formats to +20", () => {
    expect(normalizePhone("01012345678")).toBe("+201012345678");
    expect(normalizePhone("+201112345678")).toBe("+201112345678");
    expect(normalizePhone("00201212345678")).toBe("+201212345678");
    expect(normalizePhone("0101 234 5678")).toBe("+201012345678");
    expect(normalizePhone("010-1234-5678")).toBe("+201012345678");
    expect(normalizePhone("٠١٠١٢٣٤٥٦٧٨")).toBe("+201012345678");
    expect(normalizePhone("01512345678")).toBe("+201512345678");
  });

  it("rejects wrong lengths, wrong prefixes and text", () => {
    for (const bad of ["", "0101234567", "010123456789", "01312345678", "phone", "01012345678x", "+20", "12"]) {
      expect(normalizePhone(bad)).toBeNull();
    }
  });

  it("accepts other international numbers within E.164 length", () => {
    expect(normalizePhone("+966501234567")).toBe("+966501234567");
    expect(normalizePhone("+1234")).toBeNull();
  });
});
