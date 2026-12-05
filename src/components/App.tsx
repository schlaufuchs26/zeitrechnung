import { useState } from "react";
import type { CalendarEntry } from "../data/calendars";
import { calendarById } from "../data/calendars";
import { ROUNDS } from "../data/rounds";
import type { GameState } from "../game/engine";
import {
  isLastRound,
  MAX_ATTEMPTS,
  maxTotal,
  nextRound,
  openHint,
  startGame,
  submitGuess,
  totalPoints,
} from "../game/engine";
import { DocumentCard } from "./DocumentCard";
import { GuessInput } from "./GuessInput";
import { Reveal } from "./Reveal";
import { Summary } from "./Summary";

type Phase = "intro" | "play" | "done";

export function App() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [state, setState] = useState<GameState>(startGame);

  const begin = () => {
    setState(startGame());
    setPhase("play");
  };

  if (phase === "intro") {
    return (
      <main>
        <h1>Zeitrechnung</h1>
        <p className="lede">
          Ten documents, each dated in a calendar that is not the Gregorian one:
          a vaccination record, a university transcript, a museum label for a
          carved stela. Name the calendar the date is written in.
        </p>
        <p className="lede">
          There are two ways in. Read the marks: Thai, Persian, Devanagari or
          Ethiopic digits and month names point at a script and a region. Or do
          the arithmetic: a year number 543 ahead of ours belongs to a calendar
          whose epoch sits 543 years earlier, and the size of that gap is the
          calendar's fingerprint.
        </p>
        <p className="lede">
          Three guesses per document, hints cost 120 points each, a first-try
          answer pays 1000. Ten documents, {maxTotal(ROUNDS.length)} points.
        </p>
        <div className="actions">
          <button className="primary" type="button" onClick={begin}>
            Open the first document
          </button>
        </div>
        <p className="footnote">
          Conversions follow the ICU calendar data behind{" "}
          <code>Intl.DateTimeFormat</code>; every printed date was checked
          against it. Background:{" "}
          <a href="https://en.wikipedia.org/wiki/List_of_calendars">
            List of calendars
          </a>
          .
        </p>
      </main>
    );
  }

  const round = ROUNDS[state.roundIndex];
  const outcome = state.outcomes[state.outcomes.length - 1];

  if (phase === "done" || round === undefined) {
    return <Summary outcomes={state.outcomes} onRestart={begin} />;
  }

  const wrong = state.wrong
    .map((id) => calendarById(id))
    .filter((entry): entry is CalendarEntry => entry !== undefined);
  const opened = round.hints.filter((hint) => state.hints.includes(hint.id));
  const last = isLastRound(state, ROUNDS);

  return (
    <main>
      <div className="topline">
        <div className="roundno">
          Document {state.roundIndex + 1} of {ROUNDS.length}
        </div>
        <div className="score">
          <strong data-testid="score">{totalPoints(state)}</strong> /{" "}
          {maxTotal(ROUNDS.length)} points
        </div>
      </div>
      <DocumentCard
        round={round}
        index={state.roundIndex}
        total={ROUNDS.length}
      />
      <div className="panel">
        {state.phase === "guessing" ? (
          <>
            <div className="label">Hints · 120 points each</div>
            <div className="hints">
              {round.hints.map((hint) => (
                <button
                  key={hint.id}
                  className="hint-btn"
                  type="button"
                  disabled={state.hints.includes(hint.id)}
                  onClick={() => setState(openHint(state, hint.id))}
                >
                  {hint.label}
                </button>
              ))}
            </div>
            {opened.length > 0 && (
              <div className="hint-text" data-testid="hint-text">
                {opened.map((hint) => (
                  <p className="hint-item" key={hint.id}>
                    <b>{hint.label}:</b> {hint.text}
                  </p>
                ))}
              </div>
            )}
            <GuessInput
              disabled={false}
              wrong={wrong}
              onGuess={(entry) => setState(submitGuess(state, round, entry.id))}
            />
            <div className="tries" data-testid="tries">
              {MAX_ATTEMPTS - state.wrong.length} of {MAX_ATTEMPTS} guesses left
            </div>
          </>
        ) : outcome ? (
          <Reveal
            round={round}
            outcome={outcome}
            isLast={last}
            onNext={() => {
              if (last) {
                setPhase("done");
              } else {
                setState(nextRound(state));
              }
            }}
          />
        ) : null}
      </div>
    </main>
  );
}
