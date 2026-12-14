import { useId, type ReactNode } from "react";

interface CardProps {
  title?: string;
  /** Extra class on the card, for layout hooks. */
  className?: string;
  /** Sits beside the title, e.g. a status <Chip>. */
  action?: ReactNode;
  children: ReactNode;
}

export function Card({ title, action, className, children }: CardProps) {
  const titleId = useId();
  return (
    <section className={className ? `card ${className}` : "card"} aria-labelledby={title ? titleId : undefined}>
      {(title || action) && (
        <header className="card__header">
          {title && (
            <h2 id={titleId} className="card__title">
              {title}
            </h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
