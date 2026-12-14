/** Fails unless every text node containing ₦ sits inside an <Amount> that has its tooltip trigger. */
export function expectEveryAmountExplained(container: HTMLElement): void {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const bad: string[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? "";
    if (!text.includes("₦")) continue;
    const amount = n.parentElement?.closest("[data-amount]");
    if (!amount?.querySelector("button[aria-label]")) bad.push(text.trim());
  }
  if (bad.length) throw new Error(`₦ figures without an <Amount> tooltip: ${bad.map((b) => `"${b}"`).join(", ")}`);
}
