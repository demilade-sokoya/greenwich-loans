import type { Part } from "@/api/types";
import { content } from "@/content";
import { explain } from "@/lib/explain";
import { formatNaira } from "@/lib/format";
import { Tooltip } from "./Tooltip";

interface AmountProps {
  kobo: number;
  /** Why it is this value: API parts, or an explanation string from the API. Required. */
  explanation: string | Part[];
  className?: string;
}

/** The only way to show a ₦ figure. Always carries its tooltip. */
export function Amount({ kobo, explanation, className }: AmountProps) {
  const missing = explanation == null || explanation === "";
  if (missing && process.env.NODE_ENV !== "production") throw new Error(content.tooltip.missingExplanation);
  const figure = formatNaira(kobo);
  return (
    <span className={className ? `amount ${className}` : "amount"} data-amount>
      <span>{figure}</span>
      {!missing && <Tooltip label={content.tooltip.why(figure)} content={explain(explanation)} />}
    </span>
  );
}
