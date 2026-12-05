import { describe, expect, test } from "bun:test";
import { CALENDARS } from "../src/data/calendars";
import { ROUNDS } from "../src/data/rounds";
import {
  ATTEMPT_POINTS,
  attemptPoints,
  HINT_COST,
  hintCost,
  isLastRound,
  MAX_ATTEMPTS,
  mayanLongCount,
  nextRound,
  normalize,
  openHint,
  resolveCalendar,
  roundPoints,
  searchCalendars,
  startGame,
  submitGuess,
  sumOutcomes,
  totalPoints,
  verdict,
} from "../src/game/engine";

const first = ROUNDS[0];
const second = ROUNDS[1];

describe("normalize", () => {
  test("strips accents, case and punctuation", () => {
    expect(normalize("  Saka, शक  ")).toBe("saka");
    expect(normalize("Dhu al-Hijjah")).toBe("dhu al hijjah");
  });
});

describe("searchCalendars", () => {
  test("finds the obvious candidates", () => {
    expect(searchCalendars("islam", CALENDARS)[0]?.id).toBe("islamic");
    expect(searchCalendars("thai", CALENDARS)[0]?.id).toBe("thai");
    expect(searchCalendars("Minguo", CALENDARS)[0]?.id).toBe("minguo");
    expect(searchCalendars("long count", CALENDARS)[0]?.id).toBe("mayan");
  });

  test("an empty query suggests nothing", () => {
    expect(searchCalendars("", CALENDARS)).toEqual([]);
    expect(searchCalendars("   ", CALENDARS)).toEqual([]);
  });

  test("no match, no suggestion", () => {
    expect(searchCalendars("aztec", CALENDARS)).toEqual([]);
  });
});

describe("resolveCalendar", () => {
  test("accepts the label and the aliases", () => {
    expect(resolveCalendar("Thai Buddhist (BE)", CALENDARS)?.id).toBe("thai");
    expect(resolveCalendar("thai", CALENDARS)?.id).toBe("thai");
    expect(resolveCalendar("hijri", CALENDARS)?.id).toBe("islamic");
    expect(resolveCalendar("ROC", CALENDARS)?.id).toBe("minguo");
    expect(resolveCalendar("nepali", CALENDARS)?.id).toBe("vikram");
  });

  test("accepts an unambiguous prefix", () => {
    expect(resolveCalendar("cop", CALENDARS)?.id).toBe("coptic");
    expect(resolveCalendar("eth", CALENDARS)?.id).toBe("ethiopic");
    expect(resolveCalendar("may", CALENDARS)?.id).toBe("mayan");
  });

  test("refuses an ambiguous prefix or an unknown name", () => {
    // "era" is both an alias of the Japanese era calendar and a word in
    // "French Republican"? no; but it is a prefix of nothing else, so it
    // resolves. "in" would hit Indian, Juche-free... keep it explicit:
    expect(resolveCalendar("a", CALENDARS)).toBeNull();
    expect(resolveCalendar("aztec", CALENDARS)).toBeNull();
    expect(resolveCalendar("", CALENDARS)).toBeNull();
  });
});

describe("scoring", () => {
  test("a first-try answer pays most, later tries pay less", () => {
    expect(attemptPoints(0)).toBe(1000);
    expect(attemptPoints(1)).toBe(600);
    expect(attemptPoints(2)).toBe(300);
    expect(attemptPoints(MAX_ATTEMPTS)).toBe(0);
    expect(ATTEMPT_POINTS.length).toBe(MAX_ATTEMPTS);
  });

  test("hints cost 120 each", () => {
    expect(HINT_COST).toBe(120);
    expect(hintCost(0)).toBe(0);
    expect(hintCost(3)).toBe(360);
    expect(roundPoints(0, 0)).toBe(1000);
    expect(roundPoints(0, 1)).toBe(880);
    expect(roundPoints(1, 2)).toBe(360);
  });

  test("a round never pays less than nothing", () => {
    expect(roundPoints(2, 3)).toBe(0);
  });

  test("more hints never pay more, farther guesses never pay more", () => {
    for (let wrong = 0; wrong <= 3; wrong++) {
      for (let hints = 0; hints <= 3; hints++) {
        const points = roundPoints(wrong, hints);
        expect(points).toBeGreaterThanOrEqual(0);
        expect(points).toBeLessThanOrEqual(roundPoints(0, 0));
        if (hints < 3)
          expect(points).toBeGreaterThanOrEqual(roundPoints(wrong, hints + 1));
        if (wrong < 3)
          expect(points).toBeGreaterThanOrEqual(roundPoints(wrong + 1, hints));
      }
    }
  });

  test("the verdict rises with the share", () => {
    expect(verdict(10000, 10000)).toBe("Keeper of the eras");
    expect(verdict(7500, 10000)).toBe("You read the year numbers");
    expect(verdict(4500, 10000)).toBe("Halfway through the epochs");
    expect(verdict(1000, 10000)).toBe("The epochs are still a puzzle");
    expect(verdict(0, 10000)).toBe("Every calendar looked the same today");
    expect(verdict(0, 0)).toBe("Every calendar looked the same today");
  });
});

describe("mayanLongCount", () => {
  test("the end of the thirteenth baktun", () => {
    expect(mayanLongCount("2012-12-21")).toBe("13.0.0.0.0");
  });

  test("matches the rounds data", () => {
    expect(mayanLongCount("2026-12-21")).toBe("13.0.14.3.13");
    expect(mayanLongCount("2025-05-20")).toBe("13.0.12.10.13");
  });
});

describe("game state", () => {
  test("starts on the first round with nothing revealed", () => {
    const state = startGame();
    expect(state.roundIndex).toBe(0);
    expect(state.phase).toBe("guessing");
    expect(state.outcomes).toEqual([]);
    expect(totalPoints(state)).toBe(0);
  });

  test("a first-try answer pays 1000 and ends the round", () => {
    const state = submitGuess(startGame(), first, first.calendarId);
    expect(state.phase).toBe("revealed");
    expect(state.solved).toBe(true);
    expect(state.points).toBe(1000);
    expect(state.outcomes).toHaveLength(1);
    expect(totalPoints(state)).toBe(1000);
  });

  test("a wrong guess costs an attempt, the second one pays 600", () => {
    const wrongFirst = submitGuess(startGame(), first, "hebrew");
    expect(wrongFirst.phase).toBe("guessing");
    expect(wrongFirst.wrong).toEqual(["hebrew"]);
    const right = submitGuess(wrongFirst, first, first.calendarId);
    expect(right.points).toBe(600);
    expect(right.outcomes[0]?.attempts).toBe(2);
  });

  test("the same wrong guess twice does not cost two attempts", () => {
    const once = submitGuess(startGame(), first, "hebrew");
    const twice = submitGuess(once, first, "hebrew");
    expect(twice.wrong).toEqual(["hebrew"]);
  });

  test("three wrong guesses end the round with nothing", () => {
    let state = startGame();
    state = submitGuess(state, first, "hebrew");
    state = submitGuess(state, first, "coptic");
    state = submitGuess(state, first, "julian");
    expect(state.phase).toBe("revealed");
    expect(state.solved).toBe(false);
    expect(state.points).toBe(0);
    expect(state.outcomes[0]?.calendarId).toBeNull();
    expect(totalPoints(state)).toBe(0);
  });

  test("hints cost points and cannot be opened twice", () => {
    const hinted = openHint(startGame(), "digits");
    expect(hinted.hints).toEqual(["digits"]);
    const again = openHint(hinted, "digits");
    expect(again.hints).toEqual(["digits"]);
    const solved = submitGuess(again, first, first.calendarId);
    expect(solved.points).toBe(880);
  });

  test("nothing happens after the reveal", () => {
    const revealed = submitGuess(startGame(), first, first.calendarId);
    expect(openHint(revealed, "digits")).toBe(revealed);
    expect(submitGuess(revealed, first, "hebrew")).toBe(revealed);
  });

  test("nextRound clears the round and keeps the outcomes", () => {
    const revealed = submitGuess(startGame(), first, first.calendarId);
    const next = nextRound(revealed);
    expect(next.roundIndex).toBe(1);
    expect(next.wrong).toEqual([]);
    expect(next.hints).toEqual([]);
    expect(next.phase).toBe("guessing");
    expect(next.outcomes).toEqual(revealed.outcomes);
    expect(totalPoints(next)).toBe(1000);
    expect(submitGuess(next, second, second.calendarId).points).toBe(1000);
  });

  test("the last round is recognised", () => {
    expect(isLastRound(startGame(), ROUNDS)).toBe(false);
    expect(
      isLastRound({ ...startGame(), roundIndex: ROUNDS.length - 1 }, ROUNDS),
    ).toBe(true);
  });

  test("outcomes add up", () => {
    expect(sumOutcomes([])).toBe(0);
    expect(
      sumOutcomes([
        {
          roundId: "a",
          calendarId: "thai",
          points: 880,
          attempts: 1,
          hints: 1,
          solved: true,
        },
        {
          roundId: "b",
          calendarId: null,
          points: 0,
          attempts: 3,
          hints: 0,
          solved: false,
        },
      ]),
    ).toBe(880);
  });
});
