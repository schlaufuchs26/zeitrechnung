import { describe, expect, test } from "bun:test";
import { CALENDARS, calendarById } from "../src/data/calendars";
import { ROUNDS } from "../src/data/rounds";
import { mayanLongCount } from "../src/game/engine";

const isoDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe("round data", () => {
  test("ten rounds with unique ids", () => {
    expect(ROUNDS).toHaveLength(10);
    const ids = ROUNDS.map((round) => round.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("every round answers with a calendar from the list", () => {
    for (const round of ROUNDS) {
      expect(calendarById(round.calendarId)).toBeDefined();
    }
  });

  test("every round offers three hints with unique ids", () => {
    for (const round of ROUNDS) {
      expect(round.hints).toHaveLength(3);
      expect(new Set(round.hints.map((hint) => hint.id)).size).toBe(3);
      for (const hint of round.hints) {
        expect(hint.label.length).toBeGreaterThan(0);
        expect(hint.text.length).toBeGreaterThan(10);
      }
    }
  });

  test("the printed Gregorian date matches the ISO date", () => {
    const format = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    for (const round of ROUNDS) {
      expect(format.format(isoDate(round.iso))).toBe(round.gregorian);
    }
  });

  test("the printed year is what the calendar says for that day", () => {
    for (const round of ROUNDS) {
      if (round.icuCalendar === null) continue;
      const parts = new Intl.DateTimeFormat(`en-u-ca-${round.icuCalendar}`, {
        year: "numeric",
        timeZone: "UTC",
      }).formatToParts(isoDate(round.iso));
      const year = parts.find((part) => part.type === "year")?.value ?? "";
      expect(Number.parseInt(year.replace(/\D/g, ""), 10)).toBe(
        round.calendarYear,
      );
    }
  });

  test("the Mayan round is the Long Count for its day", () => {
    const round = ROUNDS.find((entry) => entry.id === "mayan-stela");
    expect(round).toBeDefined();
    if (!round) return;
    expect(mayanLongCount(round.iso)).toBe(round.display);
  });

  test("every round has a readable document and a full reveal", () => {
    for (const round of ROUNDS) {
      expect(round.document.length).toBeGreaterThan(5);
      expect(round.display.length).toBeGreaterThan(0);
      expect(round.transliteration.length).toBeGreaterThan(0);
      expect(round.footnote.length).toBeGreaterThan(0);
      for (const value of Object.values(round.reveal)) {
        expect(value.length).toBeGreaterThan(15);
      }
    }
  });

  test("no two rounds test the same calendar", () => {
    const calendars = ROUNDS.map((round) => round.calendarId);
    expect(new Set(calendars).size).toBe(calendars.length);
  });

  test("the answer list stays bigger than the rounds", () => {
    expect(CALENDARS.length).toBeGreaterThan(ROUNDS.length + 5);
    const ids = CALENDARS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
