import type { ScoreBand } from "@/api/types";

/** SVG geometry for the semicircle gauge (viewBox units, not CSS pixels). */
export const GAUGE = { cx: 120, cy: 120, r: 100, width: 240, height: 140, stroke: 14 } as const;
/** Clear space left between two segments after their round end caps (each reaches half the stroke into the gap). */
export const VISIBLE_GAP = 6;
/** Space between segments as a fraction of the whole arc: the caps plus the clear space. */
export const SEGMENT_GAP = (GAUGE.stroke + VISIBLE_GAP) / (Math.PI * GAUGE.r);

const ascending = (bands: ScoreBand[]) => [...bands].sort((a, b) => a.min - b.min);
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** The band holding `score`. A score outside every band gets the nearest end band. */
export function bandFor(score: number, bands: ScoreBand[]): ScoreBand {
  const sorted = ascending(bands);
  return sorted.find((b) => score >= b.min && score <= b.max) ?? (score < sorted[0].min ? sorted[0] : sorted[sorted.length - 1]);
}

/** One 0 to 1 fill per band, in the order given: full below the score, partial in its band, empty above. */
export function segmentFills(score: number, bands: ScoreBand[]): number[] {
  return bands.map((b) => clamp01((score - b.min) / (b.max - b.min)));
}

/** Where the gauge point at `fraction` (0 left end, 0.5 top, 1 right end) sits. */
export function pointOnArc(fraction: number): { x: number; y: number } {
  const angle = Math.PI * fraction;
  return { x: GAUGE.cx - GAUGE.r * Math.cos(angle), y: GAUGE.cy - GAUGE.r * Math.sin(angle) };
}

/** Start and end of each band's segment along the arc (0 to 1), longer for wider bands, with a gap between. */
export function segmentArcs(bands: ScoreBand[], gap = SEGMENT_GAP): { start: number; end: number }[] {
  const total = bands.reduce((sum, b) => sum + (b.max - b.min), 0);
  const room = 1 - gap * (bands.length - 1);
  let start = 0;
  return bands.map((b) => {
    const end = start + (room * (b.max - b.min)) / total;
    const arc = { start, end };
    start = end + gap;
    return arc;
  });
}

/** Where the marker sits on the arc: inside the segment of the score's band, in step with that segment's fill. */
export function markerFraction(score: number, bands: ScoreBand[]): number {
  const arcs = segmentArcs(bands);
  const i = bands.indexOf(bandFor(score, bands));
  return arcs[i].start + segmentFills(score, bands)[i] * (arcs[i].end - arcs[i].start);
}

const fixed = (n: number) => n.toFixed(2);
/** SVG path for the part of the arc between two fractions. */
export function arcPath(start: number, end: number): string {
  const a = pointOnArc(start);
  const b = pointOnArc(end);
  return `M${fixed(a.x)} ${fixed(a.y)} A${GAUGE.r} ${GAUGE.r} 0 ${end - start > 0.5 ? 1 : 0} 1 ${fixed(b.x)} ${fixed(b.y)}`;
}
