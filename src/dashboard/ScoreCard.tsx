"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/api/client";
import type { CreditScore } from "@/api/types";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { content } from "@/content";
import { HIDE_SCORE_AFTER_MS, MS_PER_SECOND, SCORE_COUNT_UP_MS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { arcPath, bandFor, GAUGE, markerFraction, pointOnArc, segmentArcs, segmentFills } from "@/lib/score";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { LockIcon } from "@/shell/icons";
import { BandList, bandStyle } from "./BandList";

const s = content.dashboard.score;
// Decorative shapes only, so the blurred card is as tall as the revealed one. No data.
const PLACEHOLDER_BANDS = ["excellent", "verygood", "good", "fair", "poor"] as const;
const easeOut = (k: number) => 1 - (1 - k) ** 3;

function Gauge({ data, value }: { data: CreditScore; value: number }) {
  const band = bandFor(value, data.bands);
  const arcs = segmentArcs(data.bands);
  const fills = segmentFills(value, data.bands);
  const marker = pointOnArc(markerFraction(value, data.bands));
  const final = bandFor(data.score, data.bands);
  return (
    <div className="score__gauge">
      <svg viewBox={`0 0 ${GAUGE.width} ${GAUGE.height}`} role="img" aria-label={s.gauge(data.score, data.max, final.label)}>
        {arcs.map((a, i) => <path key={`t${data.bands[i].id}`} className="gauge__track" strokeWidth={GAUGE.stroke} d={arcPath(a.start, a.end)} />)}
        {arcs.map((a, i) => (
          <path
            key={`f${data.bands[i].id}`} className="gauge__fill" strokeWidth={GAUGE.stroke} d={arcPath(a.start, a.end)} pathLength={1}
            strokeDasharray={`${Number(fills[i].toFixed(3))} 1`} strokeOpacity={fills[i] > 0 ? 1 : 0} style={bandStyle(data.bands[i].id)}
          />
        ))}
        <circle className="gauge__marker" data-marker="" cx={marker.x.toFixed(1)} cy={marker.y.toFixed(1)} r="10" style={bandStyle(band.id)} />
        <text className="gauge__end" x={GAUGE.cx - GAUGE.r} y={GAUGE.height - 2} textAnchor="middle">{data.min}</text>
        <text className="gauge__end" x={GAUGE.cx + GAUGE.r} y={GAUGE.height - 2} textAnchor="middle">{data.max}</text>
      </svg>
      <p className="score__number">{Math.round(value)}</p>
    </div>
  );
}

/** D2. Blurred until the customer asks; fetches /credit-score on the first reveal only, and hides again after HIDE_SCORE_AFTER_MS. */
export function ScoreCard() {
  const reduced = usePrefersReducedMotion();
  const [data, setData] = useState<CreditScore>();
  const [shown, setShown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLButtonElement>(null);
  const wasShown = useRef(false);

  async function reveal() {
    if (loading) return;
    setFailed(false);
    if (!data) {
      setLoading(true);
      try {
        setData(await apiClient<CreditScore>("/credit-score"));
      } catch {
        setFailed(true);
        return;
      } finally {
        setLoading(false);
      }
    }
    setProgress(0);
    setShown(true);
  }

  useEffect(() => {
    if (!shown) return;
    let live = true; // a timer from an earlier reveal must not hide a newer one
    const id = setTimeout(() => live && setShown(false), HIDE_SCORE_AFTER_MS);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [shown]);

  useEffect(() => {
    if (!shown) return;
    if (reduced) return;
    let live = true;
    let start: number | null = null;
    let id = 0;
    const step = (t: number) => {
      if (!live) return;
      start ??= t;
      const k = Math.min(1, (t - start) / SCORE_COUNT_UP_MS);
      setProgress(k);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => {
      live = false;
      cancelAnimationFrame(id);
    };
  }, [shown, reduced]);

  // After re-hiding, put focus back on the button, unless the customer has moved on to something else.
  useEffect(() => {
    const active = document.activeElement;
    if (wasShown.current && !shown && (!active || active === document.body || box.current?.contains(active))) ask.current?.focus();
    wasShown.current = shown;
  }, [shown]);

  const p = reduced ? 1 : progress;
  const value = data ? data.min + (data.score - data.min) * easeOut(p) : 0;

  return (
    <Card title={s.title} className="score" action={<Chip status="neutral">{s.private}</Chip>}>
      <div ref={box} className="score__box">
        {shown && data ? (
          <div className="score__shown">
            <Gauge data={data} value={value} />
            <p className="score__band" style={bandStyle(bandFor(value, data.bands).id)}>{bandFor(value, data.bands).label}</p>
            <p className="muted">{s.updated(formatDate(data.updatedAt), data.source)}</p>
            <BandList bands={data.bands} mine={data.band} />
          </div>
        ) : (
          <div className="score__hidden">
            <div className="score__art" aria-hidden="true">
              <span className="score__arc" />
              <span className="score__blob score__blob--number" />
              <span className="score__blob score__blob--chip" />
              {PLACEHOLDER_BANDS.map((id) => <span key={id} className="score__blob score__blob--row" style={bandStyle(id)} />)}
            </div>
            <div className="score__cover">
              <LockIcon />
              <p className="strong">{s.hidden}</p>
              {failed && <p role="alert">{s.error}</p>}
              <button ref={ask} type="button" className="btn btn--primary score__show" aria-busy={loading || undefined} onClick={reveal}>
                {failed ? s.retry : s.show}
              </button>
            </div>
          </div>
        )}
      </div>
      <p role="status" className="sr-only">{shown ? s.showing : ""}</p>
      <p className="muted">{s.hint(HIDE_SCORE_AFTER_MS / MS_PER_SECOND)}</p>
      <Link href="/score" className="lnk">{s.explainer}</Link>
    </Card>
  );
}
