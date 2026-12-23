import { describe, expect, it } from "vitest";
import { gradeLabel, orderCurriculumWords, orderUnits, parseGrade, unitsFrom } from "@/features/curriculum/curriculum";

const units = [
  { id: "u3", term: 2, sort: 1 },
  { id: "u1", term: 1, sort: 1 },
  { id: "u2", term: 1, sort: 2 },
  { id: "u4", term: 2, sort: 2 },
];

describe("unit order", () => {
  it("puts the first term before the second, then follows the unit order", () => {
    expect(orderUnits(units).map((unit) => unit.id)).toEqual(["u1", "u2", "u3", "u4"]);
  });
  it("does not change the input", () => {
    const copy = [...units];
    orderUnits(units);
    expect(units).toEqual(copy);
  });
  it("starts at the chosen unit, goes forward, then returns to the skipped ones", () => {
    expect(unitsFrom(units, "u3").map((unit) => unit.id)).toEqual(["u3", "u4", "u1", "u2"]);
  });
  it("keeps the book order for no choice, the first unit or an unknown unit", () => {
    const book = ["u1", "u2", "u3", "u4"];
    expect(unitsFrom(units, null).map((unit) => unit.id)).toEqual(book);
    expect(unitsFrom(units, "u1").map((unit) => unit.id)).toEqual(book);
    expect(unitsFrom(units, "deleted").map((unit) => unit.id)).toEqual(book);
  });
});

describe("word order", () => {
  const words = [
    { id: "a", unit_id: "u2", lessonSort: 1, wordSort: 2, term: "b" },
    { id: "b", unit_id: "u1", lessonSort: 2, wordSort: 1, term: "c" },
    { id: "c", unit_id: "u1", lessonSort: 1, wordSort: 5, term: "d" },
    { id: "d", unit_id: "u1", lessonSort: 1, wordSort: 5, term: "a" },
    { id: "e", unit_id: "gone", lessonSort: 0, wordSort: 0, term: "z" },
  ];
  it("goes unit, then lesson, then book order, then alphabetical, and drops words of unknown units", () => {
    expect(orderCurriculumWords(words, units, null).map((word) => word.id)).toEqual(["d", "c", "b", "a"]);
  });
  it("starts from the chosen unit", () => {
    expect(orderCurriculumWords(words, units, "u2").map((word) => word.id)).toEqual(["a", "d", "c", "b"]);
  });
});

describe("grades", () => {
  it("parses only 1, 2 or 3", () => {
    expect(parseGrade("2")).toBe(2);
    expect(parseGrade(3)).toBe(3);
    for (const bad of ["0", "4", "", null, undefined, "x", "1.5"]) expect(parseGrade(bad)).toBeNull();
  });
  it("labels grades in Arabic", () => {
    expect(gradeLabel(3)).toBe("الصف الثالث الثانوي");
    expect(gradeLabel(null)).toBe("");
  });
});
