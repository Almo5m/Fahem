import { describe, expect, it } from "vitest";
import { cairoHour, estimateMinutes, greetingFor, shortDayName } from "@/lib/format";

describe("format helpers", () => {
  it("reads the hour in Cairo", () => {
    expect(cairoHour(new Date("2026-12-14T07:30:00Z"))).toBe(9);
    expect(cairoHour(new Date("2026-12-14T22:30:00Z"))).toBe(0);
  });

  it("greets by time of day in Cairo", () => {
    expect(greetingFor(new Date("2026-12-14T06:00:00Z"))).toBe("صباح الخير");
    expect(greetingFor(new Date("2026-12-14T12:00:00Z"))).toBe("نهارك سعيد");
    expect(greetingFor(new Date("2026-12-14T19:00:00Z"))).toBe("مساء الخير");
    expect(greetingFor(new Date("2026-12-14T00:30:00Z"))).toBe("مساء الخير");
    expect(greetingFor(new Date("2026-12-14T03:30:00Z"))).toBe("صباح الخير");
    expect(greetingFor(new Date("2026-12-14T21:30:00Z"))).toBe("مساء الخير");
  });

  it("names weekdays from a calendar date", () => {
    expect(shortDayName("2026-12-12")).toBe("سبت");
    expect(shortDayName("2026-12-18")).toBe("جمعة");
    expect(shortDayName("2026-12-13")).toBe("أحد");
  });

  it("estimates at least one minute", () => {
    expect(estimateMinutes(0, 0)).toBe(1);
    expect(estimateMinutes(20, 10)).toBe(20);
  });
});
