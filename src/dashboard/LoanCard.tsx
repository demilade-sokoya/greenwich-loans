import type { CSSProperties } from "react";
import type { ApiError } from "@/api/client";
import type { Loan, LoansResponse } from "@/api/types";
import { Amount } from "@/components/Amount";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { Notice } from "@/components/Notice";
import { content } from "@/content";
import { moneyProps } from "@/lib/explain";
import { formatDate, formatShortDate } from "@/lib/format";
import { CardSkeleton } from "./Skeleton";

const c = content.dashboard.loan;

function OneLoan({ loan, now }: { loan: Loan; now: number }) {
  const { nextPayment, paymentsMade, paymentsTotal } = loan;
  const date = formatShortDate(nextPayment.date, now);
  return (
    <Card title={loan.productName} className="loan">
      {loan.status === "overdue" ? <Chip status="error">{c.overdue}</Chip> : <Chip status="active">{c.active}</Chip>}
      <div className="loan__left">
        <p className="muted">{c.left}</p>
        <p className="big">
          <Amount {...moneyProps(loan.leftToRepay)} />
        </p>
        <p>
          {paymentsTotal === 1 ? (
            c.oneRepayment(nextPayment.source, date)
          ) : (
            <>
              {c.nextPayment} <Amount {...moneyProps(nextPayment.amount)} />
              {c.on(date)}
              {c.paidOf(paymentsMade, paymentsTotal)}
            </>
          )}
        </p>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-label={c.progress}
        aria-valuemin={0}
        aria-valuemax={paymentsTotal}
        aria-valuenow={paymentsMade}
        aria-valuetext={c.progressText(paymentsMade, paymentsTotal)}
        style={{ "--progress": paymentsMade / paymentsTotal } as CSSProperties}
      >
        <span />
      </div>
      <dl className="rows">
        <div>
          <dt>{c.type}</dt>
          <dd>{loan.productName}</dd>
        </div>
        <div>
          <dt>{c.startedOn}</dt>
          <dd>{formatDate(loan.startedOn)}</dd>
        </div>
        <div>
          <dt>{c.amount}</dt>
          <dd>
            <Amount {...moneyProps(loan.amount)} />
          </dd>
        </div>
        <div>
          <dt>{c.due(date)}</dt>
          <dd>
            <Amount {...moneyProps(nextPayment.amount)} />
          </dd>
        </div>
        {loan.lateFee && (
          <div>
            <dt>{c.lateFee}</dt>
            <dd>
              <Amount {...moneyProps(loan.lateFee)} />
            </dd>
          </div>
        )}
      </dl>
      <div className="actions">
        <Button href={`/loans/${loan.id}/pay`}>{c.pay}</Button>
        <Button href={`/loans/${loan.id}`} variant="secondary">
          {c.view}
        </Button>
      </div>
    </Card>
  );
}

interface LoanCardsProps {
  loans?: LoansResponse;
  error?: ApiError;
  retry: () => void;
  now: number;
}

/** One card per loan. If /loans fails the card says so calmly and the rest of the page carries on. */
export function LoanCards({ loans, error, retry, now }: LoanCardsProps) {
  if (error)
    return (
      <Card title={c.errorTitle}>
        <Notice tone="error">
          <p>{c.error}</p>
          <Button variant="secondary" onClick={retry}>
            {c.retry}
          </Button>
        </Notice>
      </Card>
    );
  if (!loans) return <CardSkeleton label={c.loading} />;
  return (
    <>
      {loans.loans.map((loan) => (
        <OneLoan key={loan.id} loan={loan} now={now} />
      ))}
    </>
  );
}
