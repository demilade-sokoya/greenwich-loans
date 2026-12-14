import Link from "next/link";
import type { ApiError } from "@/api/client";
import type { PastLoan } from "@/api/types";
import { Amount } from "@/components/Amount";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { content } from "@/content";
import { moneyProps } from "@/lib/explain";
import { LockIcon } from "@/shell/icons";
import { CardSkeleton } from "./Skeleton";

const h = content.dashboard.history;

export function HistoryCard({ history, error }: { history?: PastLoan[]; error?: ApiError }) {
  if (!history && !error) return <CardSkeleton label={h.loading} />;
  const items = [...(history ?? [])].sort((a, b) => b.repaidOn.localeCompare(a.repaidOn));
  return (
    <Card title={h.title} action={items.length ? <Link href="/loans/history" className="lnk">{h.seeAll}</Link> : undefined}>
      {error ? (
        <p className="muted">{h.error}</p>
      ) : items.length ? (
        <ul className="rows" aria-label={h.list}>
          {items.map((p) => (
            <li key={p.id}>
              <div>
                <p className="strong">{p.productName}</p>
                <p className="muted">{p.period}</p>
              </div>
              <div className="end">
                <Amount {...moneyProps(p.amount)} />
                <Chip status="neutral">{h.repaid}</Chip>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p className="strong">{h.emptyTitle}</p>
          <p className="muted">{h.emptyBody}</p>
        </div>
      )}
    </Card>
  );
}

/** Placeholder until slice 5 builds the real card: blurred shapes only, no score data is asked for. */
export function ScoreSlot() {
  const s = content.dashboard.score;
  return (
    <Card title={s.title} action={<Chip status="neutral">{s.private}</Chip>}>
      <div className="score-slot">
        <div className="score-slot__art" aria-hidden="true">
          <span className="score-slot__arc" />
          <span className="skeleton" />
          <span className="skeleton skeleton--short" />
          <span className="skeleton" />
        </div>
        <p className="score-slot__note">
          <LockIcon />
          {s.hidden}
        </p>
      </div>
    </Card>
  );
}
