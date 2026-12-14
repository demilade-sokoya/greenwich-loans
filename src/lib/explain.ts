import type { Money, Part } from "@/api/types";
import { formatNaira } from "./format";

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Tooltip sentence from API parts ("₦300,000 advance + ₦6,000 fee (2%)"), or a plain string as is. */
export function explain(explanation: string | Part[]): string {
  if (typeof explanation === "string") {
    if (!explanation.trim()) throw new Error("explain() needs a non-empty explanation");
    return explanation;
  }
  if (explanation.length === 0) throw new Error("explain() needs at least one part");
  return explanation
    .map((p, i) => {
      const text = `${formatNaira(Math.abs(p.amount))} ${lowerFirst(p.label)}`;
      if (i === 0) return p.amount < 0 ? `-${text}` : text;
      return `${p.amount < 0 ? "-" : "+"} ${text}`;
    })
    .join(" ");
}

/** Spread a Money value into <Amount {...moneyProps(m)} />. */
export function moneyProps(m: Money) {
  return { kobo: m.amount, explanation: (m.parts?.length ? m.parts : m.explanation) as string | Part[] };
}
