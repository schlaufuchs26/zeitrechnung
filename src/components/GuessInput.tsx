import { useState } from "react";
import type { CalendarEntry } from "../data/calendars";
import { CALENDARS } from "../data/calendars";
import { resolveCalendar, searchCalendars } from "../game/engine";

/**
 * The answer box. Typing filters the eighteen calendars; a click on a
 * suggestion or Enter on an unambiguous name submits it.
 */
export function GuessInput({
  disabled,
  wrong,
  onGuess,
}: {
  disabled: boolean;
  wrong: readonly CalendarEntry[];
  onGuess: (entry: CalendarEntry) => void;
}) {
  const [query, setQuery] = useState("");
  const suggestions = disabled ? [] : searchCalendars(query, CALENDARS);

  const submit = (entry: CalendarEntry) => {
    setQuery("");
    onGuess(entry);
  };

  return (
    <div className="guess">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (disabled) return;
          const entry = resolveCalendar(query, CALENDARS);
          if (entry) submit(entry);
        }}
      >
        <label className="label" htmlFor="calendar-guess">
          Which calendar is this?
        </label>
        <div className="guess-row">
          <input
            id="calendar-guess"
            data-testid="guess-input"
            type="text"
            autoComplete="off"
            placeholder="start typing: thai, hijri, ethiopic …"
            value={query}
            disabled={disabled}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            className="primary"
            type="submit"
            disabled={disabled || resolveCalendar(query, CALENDARS) === null}
          >
            Guess
          </button>
        </div>
      </form>
      {suggestions.length > 0 && (
        <div className="suggestions" data-testid="suggestions">
          {suggestions.map((entry) => (
            <button key={entry.id} type="button" onClick={() => submit(entry)}>
              {entry.label}
            </button>
          ))}
        </div>
      )}
      {wrong.length > 0 && (
        <div className="wrong" data-testid="wrong">
          {wrong.map((entry) => (
            <span key={entry.id}>not {entry.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
