import { notFound } from "next/navigation";
import { Amount } from "@/components/Amount";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { Notice } from "@/components/Notice";
import { Tooltip } from "@/components/Tooltip";
import { moneyProps } from "@/lib/explain";
import { formatDate } from "@/lib/format";
import { fixtures } from "@/mocks/fixtures";
import { ThemeSwitch } from "./ThemeSwitch";

/** Dev only: every foundation component in every state. 404s in production builds. Not customer copy. */
export default function KitchenSink() {
  if (process.env.NODE_ENV === "production") notFound();

  const { loans, totals } = fixtures.A.loans;
  const loan = loans[0];
  const [pastDigital, pastSalary] = fixtures.A.history;
  const digital = fixtures.J.loans.loans[0];

  return (
    <main className="sink">
      <h1>Kitchen sink</h1>
      <div className="sink__row">
        <ThemeSwitch />
      </div>

      <div className="sink__grid">
        <Card title="Salary advance" action={<Chip status="active">Active</Chip>}>
          <div>
            <p className="sink__muted">Amount left to repay</p>
            <p className="sink__big">
              <Amount {...moneyProps(loan.leftToRepay)} />
            </p>
            <p>One repayment, taken from {loan.nextPayment.source} on {formatDate(loan.endsOn)}</p>
          </div>
          <ul className="sink__rows">
            <li>
              <span>Advanced on</span>
              <span>{formatDate(loan.startedOn)}</span>
            </li>
            <li>
              <span>Loan amount</span>
              <Amount {...moneyProps(loan.amount)} />
            </li>
            <li>
              <span>Repayment due · {formatDate(loan.endsOn)}</span>
              <Amount {...moneyProps(loan.nextPayment.amount)} />
            </li>
          </ul>
          <div className="sink__row">
            <Button href="/dev/kitchen-sink">Make a payment</Button>
            <Button variant="secondary" href="/dev/kitchen-sink">View loan details</Button>
          </div>
        </Card>

        <Card title="Loan history" action={<Button variant="secondary" href="/dev/kitchen-sink">See all</Button>}>
          <ul className="sink__rows">
            {[pastDigital, pastSalary].map((p) => (
              <li key={p.id}>
                <span>{p.product === "salary" ? "Salary advance" : "Digital loan"}<br /><span className="sink__muted">{p.period}</span></span>
                <span>
                  <Amount {...moneyProps(p.amount)} />
                  <br />
                  <Chip status="neutral">Repaid</Chip>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Amounts and tooltips">
        <p>
          Explained from parts: <Amount {...moneyProps(loan.leftToRepay)} />
        </p>
        <p>
          Explained from text: <Amount {...moneyProps(digital.topUp!.maxAmount)} />
        </p>
        <p>
          Totals: <Amount {...moneyProps(totals.leftToRepay)} />
        </p>
        <p>
          Bare tooltip: <Tooltip label="About this note" content="A tooltip on its own." />
        </p>
      </Card>

      <Card title="Buttons">
        <div className="sink__row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button href="/dev/kitchen-sink" variant="secondary">As a link</Button>
        </div>
        <div className="sink__dark">
          <h2>On dark green</h2>
          <Button variant="cta-on-dark">Check what you can borrow</Button>
        </div>
      </Card>

      <Card title="Chips and notices">
        <div className="sink__row">
          <Chip status="active">Active</Chip>
          <Chip status="error">Action needed</Chip>
          <Chip status="neutral">Repaid</Chip>
          <Chip status="pending">Pending</Chip>
        </div>
        <Notice tone="info">Your code was sent.</Notice>
        <Notice tone="error">That code is not right. You have 2 tries left.</Notice>
      </Card>
    </main>
  );
}
