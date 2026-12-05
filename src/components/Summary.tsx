import { calendarById } from "../data/calendars";
import { ROUNDS } from "../data/rounds";
import type { Outcome } from "../game/engine";
import { maxTotal, sumOutcomes, verdict } from "../game/engine";

export function Summary({
  outcomes,
  onRestart,
}: {
  outcomes: readonly Outcome[];
  onRestart: () => void;
}) {
  const total = sumOutcomes(outcomes);
  const max = maxTotal(ROUNDS.length);
  return (
    <section data-testid="summary">
      <div className="label">Your result</div>
      <div className="summary-total" data-testid="total">
        {total}
        <small> / {max}</small>
      </div>
      <p className="lede">{verdict(total, max)}</p>
      <div className="summary-list">
        {outcomes.map((outcome, index) => {
          const round = ROUNDS.find((r) => r.id === outcome.roundId);
          const answer = calendarById(
            outcome.calendarId ?? round?.calendarId ?? "",
          );
          return (
            <div className="summary-row" key={outcome.roundId}>
              <span className="n">{index + 1}</span>
              <span>
                {answer?.label ?? "unknown calendar"}
                {outcome.solved ? null : (
                  <span className="miss"> · missed</span>
                )}
              </span>
              <span className={`p${outcome.points === 0 ? " zero" : ""}`}>
                {outcome.points}
              </span>
            </div>
          );
        })}
      </div>
      <div className="actions">
        <button className="primary" type="button" onClick={onRestart}>
          Play again
        </button>
      </div>
    </section>
  );
}
