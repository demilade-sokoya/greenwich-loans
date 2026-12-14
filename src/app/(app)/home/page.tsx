"use client";

import type { LoansResponse, PastLoan, Payment } from "@/api/types";
import { useApi } from "@/api/useApi";
import { content } from "@/content";
import { LoanCards } from "@/dashboard/LoanCard";
import { PaymentsCard } from "@/dashboard/PaymentsCard";
import { ScoreCard } from "@/dashboard/ScoreCard";
import { HistoryCard } from "@/dashboard/SideCards";
import { GREETING_EVENING_HOUR, GREETING_NOON_HOUR } from "@/lib/constants";
import { formatLongDate, lagosHour } from "@/lib/format";
import { useNow } from "@/lib/useNow";
import { useCustomer } from "@/session/SessionProvider";

const partOfDay = (now: number) => {
  const hour = lagosHour(now);
  return hour < GREETING_NOON_HOUR ? "morning" : hour < GREETING_EVENING_HOUR ? "afternoon" : "evening";
};

/** D1 Home, active loan. Only /me, /loans, /loans/history and /payments: nothing that needs consent. */
export default function HomePage() {
  const customer = useCustomer();
  const now = useNow(); // 0 on the server, so the greeting waits for the client
  const loans = useApi<LoansResponse>("/loans");
  const history = useApi<PastLoan[]>("/loans/history");
  const payments = useApi<Payment[]>("/payments");

  return (
    <div className="dash">
      <header className="dash__greeting">
        <p className="muted">{now ? formatLongDate(now) : " "}</p>
        {customer && now ? <h1>{content.dashboard.greeting(partOfDay(now), customer.firstName)}</h1> : <span className="skeleton skeleton--title" aria-hidden="true" />}
      </header>
      <div className="dash__main">
        <LoanCards loans={loans.data} error={loans.error} retry={loans.refetch} now={now} />
        <PaymentsCard loans={loans.data} loansError={loans.error} payments={payments.data} paymentsError={payments.error} now={now} />
      </div>
      <div className="dash__side">
        <HistoryCard history={history.data} error={history.error} />
        <ScoreCard />
      </div>
    </div>
  );
}
