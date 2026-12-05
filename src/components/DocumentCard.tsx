import type { Round } from "../data/rounds";

/** One sheet of paper with a date on it, drawn in CSS. */
export function DocumentCard({
  round,
  index,
  total,
}: {
  round: Round;
  index: number;
  total: number;
}) {
  return (
    <article className="doc" aria-label="Document">
      <div className="stamp" aria-hidden="true">
        doc.
        <br />
        {index + 1}/{total}
      </div>
      <div className="doc-type">{round.document}</div>
      <div className="doc-date" data-testid="doc-date">
        {round.display}
      </div>
      <div className="doc-translit">{round.transliteration}</div>
      <div className="doc-foot">
        <span>{round.footnote}</span>
        <span>archive copy</span>
      </div>
    </article>
  );
}
