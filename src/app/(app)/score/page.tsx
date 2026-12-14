"use client";

import Link from "next/link";
import type { CreditScore } from "@/api/types";
import { useApi } from "@/api/useApi";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { content } from "@/content";
import { BandList } from "@/dashboard/BandList";
import { formatDate } from "@/lib/format";
import { BackIcon } from "@/shell/icons";

const c = content.scoreExplainer;
const List = ({ items }: { items: string[] }) => (
  <ul className="read__list">{items.map((t) => <li key={t}>{t}</li>)}</ul>
);

/** D3. Reads /credit-score only for the bands and the date; the customer's own score is never shown here. */
export default function ScorePage() {
  const { data, error, refetch } = useApi<CreditScore>("/credit-score");
  return (
    <div className="read">
      <Link href="/home" className="lnk read__back"><BackIcon />{c.back}</Link>
      <h1>{c.title}</h1>
      {data && <p>{c.intro(data.min, data.max)}</p>}
      <Card title={c.bandsTitle}>
        {data ? (
          <BandList bands={data.bands} />
        ) : error ? (
          <>
            <p>{c.bandsError}</p>
            <Button variant="secondary" onClick={refetch}>{content.dashboard.score.retry}</Button>
          </>
        ) : (
          <span className="skeleton" aria-hidden="true" />
        )}
      </Card>
      <Card title={c.movesTitle}>
        <List items={c.moves} />
        <p className="muted">{c.placeholderNote}</p>
      </Card>
      <Card title={c.notTitle}>
        <List items={c.notAffecting} />
      </Card>
      <Card title={c.sourceTitle}>
        {data && <p>{c.source(formatDate(data.updatedAt))}</p>}
        <p className="muted">{c.wrong}</p>
        <Link href="/help/complaint" className="lnk">{c.tellUs}</Link>
      </Card>
    </div>
  );
}
