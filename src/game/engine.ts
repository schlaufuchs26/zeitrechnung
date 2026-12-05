/**
 * Pure game logic: matching a typed answer to a calendar, scoring a round, and
 * the small state machine behind one play-through. No React here, so the rules
 * are testable on their own.
 */
import type { CalendarEntry } from "../data/calendars";
import type { Round } from "../data/rounds";

export const MAX_ATTEMPTS = 3;
/** Each hint costs the same, whether the player buys one or all three. */
export const HINT_COST = 120;
/** Points for a right answer, indexed by the wrong guesses before it. */
export const ATTEMPT_POINTS: readonly number[] = [1000, 600, 300];

export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function keys(entry: CalendarEntry): string[] {
  return [entry.label, ...entry.aliases].map(normalize);
}

/**
 * Suggestions for the answer box, best first. A prefix match beats a match
 * inside the name, so "islam" puts "Islamic (Hijri, lunar)" on top.
 */
export function searchCalendars(
  query: string,
  calendars: readonly CalendarEntry[],
  limit = 6,
): CalendarEntry[] {
  const q = normalize(query);
  if (q.length === 0) return [];
  const ranked: { entry: CalendarEntry; rank: number }[] = [];
  for (const entry of calendars) {
    let rank = Number.POSITIVE_INFINITY;
    for (const key of keys(entry)) {
      if (key === q) rank = Math.min(rank, 0);
      else if (key.startsWith(q)) rank = Math.min(rank, 1);
      else if (key.includes(q)) rank = Math.min(rank, 2);
    }
    if (Number.isFinite(rank)) ranked.push({ entry, rank });
  }
  ranked.sort(
    (a, b) => a.rank - b.rank || a.entry.label.localeCompare(b.entry.label),
  );
  return ranked.slice(0, limit).map((r) => r.entry);
}

/**
 * The calendar a typed answer names, or null when the answer is empty,
 * unknown, or could mean more than one calendar ("era", "indian").
 */
export function resolveCalendar(
  query: string,
  calendars: readonly CalendarEntry[],
): CalendarEntry | null {
  const q = normalize(query);
  if (q.length === 0) return null;
  const exact = calendars.filter((entry) => keys(entry).includes(q));
  if (exact.length === 1) return exact[0] ?? null;
  if (exact.length > 1) return null;
  const prefixed = calendars.filter((entry) =>
    keys(entry).some((key) => key.startsWith(q)),
  );
  return prefixed.length === 1 ? (prefixed[0] ?? null) : null;
}

export function attemptPoints(wrongSoFar: number): number {
  return ATTEMPT_POINTS[wrongSoFar] ?? 0;
}

export function hintCost(hintsUsed: number): number {
  return hintsUsed * HINT_COST;
}

/** A round never pays less than nothing, however many hints were bought. */
export function roundPoints(wrongSoFar: number, hintsUsed: number): number {
  return Math.max(0, attemptPoints(wrongSoFar) - hintCost(hintsUsed));
}

export function maxTotal(roundCount: number): number {
  return roundCount * (ATTEMPT_POINTS[0] ?? 0);
}

export function verdict(total: number, max: number): string {
  const share = max > 0 ? total / max : 0;
  if (share >= 0.9) return "Keeper of the eras";
  if (share >= 0.7) return "You read the year numbers";
  if (share >= 0.4) return "Halfway through the epochs";
  if (share > 0) return "The epochs are still a puzzle";
  return "Every calendar looked the same today";
}

/** Long Count date for a Gregorian day, with the GMT correlation 584283. */
export function mayanLongCount(iso: string): string {
  const day = Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
  const jdn = day + 2_440_588; // 1970-01-01 is JDN 2440588
  let rest = jdn - 584_283;
  const baktun = Math.floor(rest / 144_000);
  rest -= baktun * 144_000;
  const katun = Math.floor(rest / 7_200);
  rest -= katun * 7_200;
  const tun = Math.floor(rest / 360);
  rest -= tun * 360;
  const winal = Math.floor(rest / 20);
  const kin = rest - winal * 20;
  return `${baktun}.${katun}.${tun}.${winal}.${kin}`;
}

export type Outcome = {
  roundId: string;
  calendarId: string | null;
  points: number;
  attempts: number;
  hints: number;
  solved: boolean;
};

export type GameState = {
  roundIndex: number;
  /** Calendar ids guessed wrong in the current round. */
  wrong: string[];
  /** Hint ids opened in the current round. */
  hints: string[];
  phase: "guessing" | "revealed";
  solved: boolean;
  points: number;
  outcomes: Outcome[];
};

export function startGame(): GameState {
  return {
    roundIndex: 0,
    wrong: [],
    hints: [],
    phase: "guessing",
    solved: false,
    points: 0,
    outcomes: [],
  };
}

export function openHint(state: GameState, hintId: string): GameState {
  if (state.phase !== "guessing") return state;
  if (state.hints.includes(hintId)) return state;
  return { ...state, hints: [...state.hints, hintId] };
}

export function submitGuess(
  state: GameState,
  round: Round,
  calendarId: string,
): GameState {
  if (state.phase !== "guessing") return state;
  if (state.wrong.includes(calendarId)) return state;

  if (calendarId === round.calendarId) {
    const points = roundPoints(state.wrong.length, state.hints.length);
    return {
      ...state,
      phase: "revealed",
      solved: true,
      points,
      outcomes: [
        ...state.outcomes,
        {
          roundId: round.id,
          calendarId,
          points,
          attempts: state.wrong.length + 1,
          hints: state.hints.length,
          solved: true,
        },
      ],
    };
  }

  const wrong = [...state.wrong, calendarId];
  if (wrong.length >= MAX_ATTEMPTS) {
    return {
      ...state,
      wrong,
      phase: "revealed",
      solved: false,
      points: 0,
      outcomes: [
        ...state.outcomes,
        {
          roundId: round.id,
          calendarId: null,
          points: 0,
          attempts: wrong.length,
          hints: state.hints.length,
          solved: false,
        },
      ],
    };
  }
  return { ...state, wrong };
}

export function nextRound(state: GameState): GameState {
  return {
    roundIndex: state.roundIndex + 1,
    wrong: [],
    hints: [],
    phase: "guessing",
    solved: false,
    points: 0,
    outcomes: state.outcomes,
  };
}

export function sumOutcomes(outcomes: readonly Outcome[]): number {
  return outcomes.reduce((sum, outcome) => sum + outcome.points, 0);
}

export function totalPoints(state: GameState): number {
  return sumOutcomes(state.outcomes);
}

export function isLastRound(
  state: GameState,
  rounds: readonly Round[],
): boolean {
  return state.roundIndex >= rounds.length - 1;
}
