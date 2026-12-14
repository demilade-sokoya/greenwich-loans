import type { CSSProperties } from "react";
import type { ScoreBand } from "@/api/types";
import { content } from "@/content";

const s = content.dashboard.score;

/** Inline custom properties pick the band's tokens; the stylesheet does the rest. */
export const bandStyle = (id: ScoreBand["id"]) =>
  ({ "--b-fill": `var(--band-${id}-fill)`, "--b-tint": `var(--band-${id}-tint)`, "--b-text": `var(--band-${id}-text)` }) as CSSProperties;

/** Excellent down to Poor. The badge marks the customer's band when `mine` is given. */
export function BandList({ bands, mine }: { bands: ScoreBand[]; mine?: ScoreBand["id"] }) {
  return (
    <ul className="bands" role="list" aria-label={s.bands}>
      {[...bands].sort((a, b) => b.min - a.min).map((b) => (
        <li key={b.id} className="band" style={bandStyle(b.id)}>
          <i className="band__dot" aria-hidden="true" />
          <b className="band__range">{s.range(b.min, b.max)}</b>
          <span className="band__label">{b.label}</span>
          {b.id === mine && <em className="band__mine">{s.yours}</em>}
        </li>
      ))}
    </ul>
  );
}
