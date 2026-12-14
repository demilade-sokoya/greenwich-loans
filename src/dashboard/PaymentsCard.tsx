import type { ApiError } from "@/api/client";
import type { LoansResponse, Payment } from "@/api/types";
import { Amount } from "@/components/Amount";
import { Card } from "@/components/Card";
import { content } from "@/content";
import { moneyProps } from "@/lib/explain";
import { formatShortDate } from "@/lib/format";
import { RECENT_PAYMENTS_SHOWN } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";
import { CardSkeleton } from "./Skeleton";

const c = content.dashboard.payments;
const byDate = (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date);

interface Props {
  loans?: LoansResponse;
  loansError?: ApiError;
  payments?: Payment[];
  paymentsError?: ApiError;
  now: number;
}

export function PaymentsCard({ loans, loansError, payments, paymentsError, now }: Props) {
  if ((!loans && !loansError) || (!payments && !paymentsError)) return <CardSkeleton label={c.loading} />;

  const names = new Map(loans?.loans.map((l) => [l.id, l.productName]));
  const upcoming = (loans?.loans ?? [])
    .flatMap((loan) => loan.schedule.filter((s) => s.state !== "paid").map((s) => ({ ...s, loan })))
    .sort(byDate);
  const recent = [...(payments ?? [])].sort(byDate).reverse().slice(0, RECENT_PAYMENTS_SHOWN);

  if (!loansError && !paymentsError && !upcoming.length && !recent.length)
    return (
      <Card title={c.title}>
        <div className="empty">
          <Image src="/illustrations/empty-no-payments.svg" alt="" width={160} height={140} unoptimized />
          <p className="strong">{c.emptyTitle}</p>
          <p className="muted">{c.emptyBody}</p>
        </div>
      </Card>
    );

  return (
    <Card title={c.title}>
      <h3 className="label">{c.upcoming}</h3>
      {loansError ? (
        <p className="muted">{c.upcomingError}</p>
      ) : upcoming.length ? (
        <ul className="rows" aria-label={c.upcomingList}>
          {upcoming.map(({ date, amount, loan }) => (
            <li key={`${loan.id}-${date}`}>
              <div>
                <p className="strong">{formatShortDate(date, now)}</p>
                <p className="muted">
                  {loan.productName}
                  {date === loan.nextPayment.date && c.from(loan.nextPayment.source)}
                </p>
              </div>
              <Amount {...moneyProps(amount)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{c.nothingDue}</p>
      )}
      <h3 className="label">{c.recent}</h3>
      {paymentsError ? (
        <p className="muted">{c.recentError}</p>
      ) : recent.length ? (
        <ul className="rows" aria-label={c.recentList}>
          {recent.map((p) => (
            <li key={p.id}>
              <div>
                <p className="strong">{formatShortDate(p.date, now)}</p>
                <p className="muted">{names.get(p.loanId) ?? c.loanFallback}</p>
              </div>
              <Amount {...moneyProps(p.amount)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{c.nothingPaid(upcoming[0] && formatShortDate(upcoming[0].date, now))}</p>
      )}
      <Link href="/loans/history" className="lnk">
        {c.history}
      </Link>
    </Card>
  );
}
