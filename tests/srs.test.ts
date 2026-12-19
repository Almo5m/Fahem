import { describe, expect, it } from "vitest";
import { applyReview, initialState, INTERVAL_DAYS, isDue, MASTERED_STREAK } from "@/features/srs/scheduler";

const DAY = 24 * 60 * 60 * 1000;
const start = new Date("2026-01-10T18:00:00Z");

describe("srs scheduler", () => {
  it("a new word is due tomorrow in box 1", () => {
    const state = initialState(start);
    expect(state.box).toBe(1);
    expect(new Date(state.dueAt).getTime() - start.getTime()).toBe(DAY);
    expect(state.mastered).toBe(false);
  });

  it("is not due before its time and due once it arrives", () => {
    const state = initialState(start);
    expect(isDue(state, new Date(start.getTime() + DAY - 1))).toBe(false);
    expect(isDue(state, new Date(start.getTime() + DAY))).toBe(true);
  });

  it("moves forward when due and answered correctly", () => {
    const due = new Date(start.getTime() + DAY);
    const { state } = applyReview(initialState(start), true, due);
    expect(state.box).toBe(2);
    expect(state.streak).toBe(1);
    expect(new Date(state.dueAt).getTime() - due.getTime()).toBe(INTERVAL_DAYS[2] * DAY);
  });

  it("does not move forward when answered early, but still counts the answer", () => {
    const early = new Date(start.getTime() + 1000);
    const before = initialState(start);
    const { state, becameMastered } = applyReview(before, true, early);
    expect(state.box).toBe(before.box);
    expect(state.streak).toBe(0);
    expect(state.dueAt).toBe(before.dueAt);
    expect(state.correctCount).toBe(1);
    expect(becameMastered).toBe(false);
  });

  it("masters a word after three correct reviews on spaced days and reports it once", () => {
    let state = initialState(start);
    let now = new Date(start);
    let masteredEvents = 0;
    for (let step = 0; step < MASTERED_STREAK; step += 1) {
      now = new Date(state.dueAt);
      const result = applyReview(state, true, now);
      state = result.state;
      if (result.becameMastered) masteredEvents += 1;
    }
    expect(state.mastered).toBe(true);
    expect(masteredEvents).toBe(1);

    const again = applyReview(state, true, new Date(state.dueAt));
    expect(again.state.mastered).toBe(true);
    expect(again.becameMastered).toBe(false);
  });

  it("caps the box at the last interval", () => {
    let state = initialState(start);
    for (let step = 0; step < 12; step += 1) {
      state = applyReview(state, true, new Date(state.dueAt)).state;
    }
    expect(state.box).toBe(INTERVAL_DAYS.length - 1);
  });

  it("a wrong answer resets the streak, loses mastery and drops two boxes but never below 1", () => {
    let state = initialState(start);
    for (let step = 0; step < 4; step += 1) state = applyReview(state, true, new Date(state.dueAt)).state;
    expect(state.mastered).toBe(true);
    const boxBefore = state.box;

    const now = new Date(state.dueAt);
    const wrong = applyReview(state, false, now).state;
    expect(wrong.streak).toBe(0);
    expect(wrong.mastered).toBe(false);
    expect(wrong.box).toBe(Math.max(1, boxBefore - 2));
    expect(wrong.wrongCount).toBe(1);

    const floor = applyReview(initialState(start), false, now).state;
    expect(floor.box).toBe(1);
    expect(new Date(floor.dueAt).getTime() - now.getTime()).toBe(DAY);
  });

  it("a wrong answer counts even when the word was not due", () => {
    const early = new Date(start.getTime() + 1000);
    const { state } = applyReview(initialState(start), false, early);
    expect(state.wrongCount).toBe(1);
    expect(state.streak).toBe(0);
  });
});
