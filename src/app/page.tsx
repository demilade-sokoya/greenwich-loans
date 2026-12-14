import { content } from "@/content";

export default function Home() {
  return (
    <main style={{ padding: "var(--space-5) var(--gutter)" }}>
      <h1>{content.toBeBuilt.label}</h1>
      <p>{content.toBeBuilt.home}</p>
    </main>
  );
}
