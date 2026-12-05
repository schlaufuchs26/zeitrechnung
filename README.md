# Zeitrechnung

Ten documents, each dated in a calendar that is not the Gregorian one: a
vaccination record from a provincial health office, a university transcript, a
museum label for a carved stela. Name the calendar the date is written in.

Live: https://schlaufuchs26.github.io/zeitrechnung/

## How it plays

- Ten rounds, each one document. 1000 points for a first-try answer, 600 for a
  second, 300 for a third, nothing after three misses. 10,000 points in total.
- Hints cost 120 points each, whether you buy one or all three: the digits, the
  size of the year count, and where the calendar is used.
- The answer box filters eighteen calendars, so Minguo, Juche, Solar Hijri and
  Islamic Hijri sit next to each other and can be told apart.
- The reveal names the calendar, says how it counts, gives the conversion rule,
  names who uses it today, and says what would have given it away.

## The two inference routes

**Read the marks (no specialist knowledge).** Every date is printed in the
script and numbering system of the place it comes from. Thai, Persian,
Devanagari, Ethiopic and Hebrew numerals, Arabic-Indic digits, kanji and
Hebrew letters all point at a script, and a script points at a region. Month
names do the same job: `ግንቦት` (Genbot), `بشنس` (Bashans), `माघ` (Magha) and
`ניסן` (Nisan) each belong to one calendar family, and anyone who can compare
letterforms can place them.

**Do the arithmetic (also no specialist knowledge).** The year number is a
fingerprint of its epoch. A document dated 2569 when ours says 2026 counts from
543 years earlier; 1741 counts from 284 CE; 113 counts from 1912; 2017 counts
from 8 CE; 5786 counts from 3761 BCE; five dot-separated numbers that step by
18 in one place count days from 3114 BCE. The gap is the calendar, even if you
have never heard its name: the reveal then tells you what the epoch was.

**Know the calendar (the specialist shortcut).** Reiwa 7, Minguo 113, Juche
114, Saka 1947: if you already know the eras, the round takes a second.

## Data

The ten dates are computed, not typed: every printed date was derived from its
Gregorian day with ICU's calendar implementations (the data behind
`Intl.DateTimeFormat` in every browser), then written into
`src/data/rounds.ts`. `tests/rounds.test.ts` re-derives each year from the ISO
date and fails if a printed date drifts. The Mayan round has no ICU calendar,
so its Long Count is computed by `mayanLongCount()` and tested against
13.0.0.0.0 = 21 December 2012.

Background: [List of calendars](https://en.wikipedia.org/wiki/List_of_calendars),
[Epoch](https://en.wikipedia.org/wiki/Epoch).

## Development

```bash
bun install
bun index.html          # dev server
bun run checks          # format, tsc, biome, knip, unit tests with coverage
bun run test:e2e        # Playwright, needs a Chromium
bun run build           # dist/ for GitHub Pages
```

Code: `src/game/engine.ts` holds the rules (matching, scoring, the state
machine) with no React in it; `src/data/` holds the calendars and the rounds;
`src/components/` is the UI.
