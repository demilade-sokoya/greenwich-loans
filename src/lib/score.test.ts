import { describe, expect, it } from "vitest";
import { creditScore } from "@/mocks/fixtures/base";
import { arcPath, bandFor, GAUGE, VISIBLE_GAP, markerFraction, pointOnArc, segmentArcs, segmentFills } from "./score";

const { bands } = creditScore;

describe("bandFor (bands from the API)", () => {
  it.each([
    [300, "poor"], [579, "poor"], [580, "fair"], [669, "fair"], [670, "good"], [739, "good"],
    [740, "verygood"], [799, "verygood"], [800, "excellent"], [850, "excellent"],
  ])("%i is %s", (score, id) => expect(bandFor(score, bands).id).toBe(id));

  it("follows whatever bands the API sends", () => {
    const custom = [{ id: "poor", label: "Low", min: 300, max: 500 }, { id: "fair", label: "High", min: 501, max: 850 }] as typeof bands;
    expect(bandFor(500, custom).label).toBe("Low");
    expect(bandFor(501, custom).label).toBe("High");
  });
});

describe("segmentFills", () => {
  it("712 fills Poor and Fair fully, Good partly, the rest not at all", () => {
    const f = segmentFills(712, bands);
    expect(f).toHaveLength(bands.length);
    expect(f[0]).toBe(1);
    expect(f[1]).toBe(1);
    expect(f[2]).toBeGreaterThan(0);
    expect(f[2]).toBeLessThan(1);
    expect(f.slice(3)).toEqual([0, 0]);
  });
  it("the minimum fills nothing and the maximum fills everything", () => {
    expect(segmentFills(300, bands).every((x) => x === 0)).toBe(true);
    expect(segmentFills(850, bands).every((x) => x === 1)).toBe(true);
  });
  it("stays between 0 and 1 for any score", () => {
    for (const s of [0, 300, 580, 700, 850, 900]) for (const x of segmentFills(s, bands)) expect(x >= 0 && x <= 1).toBe(true);
  });
});

describe("arc geometry", () => {
  it("pointOnArc: 0 is the left end, 1 the right end, 0.5 the top", () => {
    const left = pointOnArc(0), right = pointOnArc(1), top = pointOnArc(0.5);
    expect(left.x).toBeCloseTo(GAUGE.cx - GAUGE.r);
    expect(left.y).toBeCloseTo(GAUGE.cy);
    expect(right.x).toBeCloseTo(GAUGE.cx + GAUGE.r);
    expect(right.y).toBeCloseTo(GAUGE.cy);
    expect(top.x).toBeCloseTo(GAUGE.cx);
    expect(top.y).toBeCloseTo(GAUGE.cy - GAUGE.r);
  });

  it("segments run left to right in order, with a gap between each, inside the arc", () => {
    const arcs = segmentArcs(bands);
    expect(arcs).toHaveLength(bands.length);
    expect(arcs[0].start).toBeCloseTo(0);
    expect(arcs.at(-1)!.end).toBeCloseTo(1);
    arcs.forEach((a, i) => {
      expect(a.end).toBeGreaterThan(a.start);
      if (i) expect(a.start).toBeGreaterThan(arcs[i - 1].end);
    });
  });

  it("leaves a visible gap between segments after the round end caps take half the stroke each", () => {
    const arcs = segmentArcs(bands);
    arcs.slice(1).forEach((a, i) => {
      const gapLength = (a.start - arcs[i].end) * Math.PI * GAUGE.r;
      expect(gapLength - GAUGE.stroke).toBeGreaterThanOrEqual(VISIBLE_GAP);
    });
  });

  it("a segment is longer when its band covers more of the range", () => {
    const [poor, fair] = segmentArcs(bands);
    expect(poor.end - poor.start).toBeGreaterThan(fair.end - fair.start);
  });

  it("the marker sits inside the arc of the score's band and moves right as the score rises", () => {
    const arcs = segmentArcs(bands);
    const m = markerFraction(712, bands);
    expect(m).toBeGreaterThan(arcs[2].start);
    expect(m).toBeLessThan(arcs[2].end);
    expect(markerFraction(300, bands)).toBeCloseTo(0);
    expect(markerFraction(850, bands)).toBeCloseTo(1);
    expect(markerFraction(800, bands)).toBeGreaterThan(markerFraction(712, bands));
  });

  it("arcPath draws an SVG arc from the start point to the end point", () => {
    const d = arcPath(0, 0.5);
    expect(d).toMatch(/^M\s?[\d.]+[ ,][\d.]+\s?A/);
    expect(d).toContain(`${GAUGE.r}`);
  });
});
