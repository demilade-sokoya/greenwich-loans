import { content } from "@/content";

/** "Step n of 2" with one bar per step. */
export function StepBar({ step, of = 2 }: { step: number; of?: number }) {
  return (
    <div className="steps">
      <p className="steps__label">{content.auth.step(step, of)}</p>
      <div className="steps__bars" aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={i < step ? "is-on" : undefined} />
        ))}
      </div>
    </div>
  );
}
