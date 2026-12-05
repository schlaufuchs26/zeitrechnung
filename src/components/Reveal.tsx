import { calendarById } from "../data/calendars";
import type { Round } from "../data/rounds";
import type { Outcome } from "../game/engine";
import { MAX_ATTEMPTS } from "../game/engine";

function attemptsLine(outcome: Outcome): string {
  if (!outcome.solved) return `missed after ${MAX_ATTEMPTS} guesses`;
  const tries =
    outcome.attempts === 1 ? "first try" : `${outcome.attempts}. try`;
  const hints =
    outcome.hints === 0
      ? "no hints"
      : outcome.hints === 1
        ? "one hint"
        : `${outcome.hints} hints`;
  return `${tries}, ${hints}`;
}

export function Reveal({
  round,
  outcome,
  isLast,
  onNext,
}: {
  round: Round;
  outcome: Outcome;
  isLast: boolean;
  onNext: () => void;
}) {
  const answer = calendarById(round.calendarId);
  return (
    <section className="reveal" data-testid="reveal">
      <div className="verdict">
        <h2>
          {outcome.solved ? "Right:" : "It was"}{" "}
          {answer?.label ?? round.calendarId}
        </h2>
        <span className="pts" data-testid="round-points">
          {outcome.points} points
        </span>
      </div>
      <div className="tries">
        {attemptsLine(outcome)} · the document reads{" "}
        <strong>{round.gregorian}</strong> in the Gregorian calendar
      </div>
      <dl className="facts">
        <div className="fact">
          <dt>Its name</dt>
          <dd>{round.reveal.nativeName}</dd>
        </div>
        <div className="fact">
          <dt>How it counts</dt>
          <dd>{round.reveal.counts}</dd>
        </div>
        <div className="fact">
          <dt>Converting</dt>
          <dd>{round.reveal.offset}</dd>
        </div>
        <div className="fact">
          <dt>Who uses it</dt>
          <dd>{round.reveal.usedBy}</dd>
        </div>
        <div className="fact">
          <dt>What gave it away</dt>
          <dd>{round.reveal.tell}</dd>
        </div>
      </dl>
      <div className="next-row">
        <button className="primary" type="button" onClick={onNext}>
          {isLast ? "See the result" : "Next document"}
        </button>
      </div>
    </section>
  );
}
