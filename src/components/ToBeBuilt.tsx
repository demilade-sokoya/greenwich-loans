import { content } from "@/content";

/** Placeholder for a screen that isn't built yet, so gaps stay visible instead of dead links. */
export function ToBeBuilt({ ids, name }: { ids: string[]; name: string }) {
  return (
    <section>
      <h1>{content.toBeBuilt.title(ids, name)}</h1>
      <p>{content.toBeBuilt.body}</p>
    </section>
  );
}
