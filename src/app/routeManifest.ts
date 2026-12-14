/**
 * Every route in the docs/SCREENS.md inventory. `built: false` routes render <ToBeBuilt> inside their layout,
 * so gaps stay visible (DECISIONS 2.13). Flip `built` when a slice ships the real page.
 *
 * Deviations from SCREENS.md:
 * - P2 is /how-it-works/[product]: SCREENS.md gives /loans/[product], which is the same path as D5 /loans/[id].
 * - P3 to P8 and P12 use the (auth) layout (own header and footer, split panel on the log-in steps).
 * - P9 Help (/help) uses the signed-in layout: the avatar menu and Profile link to it. A public variant comes in slice 13.
 * - A11 and A12 share /apply/decision (referred and declined are states of one page).
 */
export interface RouteEntry {
  /** Screen ids from the SCREENS.md inventory. */
  ids: string[];
  name: string;
  /** Next.js style, e.g. /loans/[id]. */
  path: string;
  layout: "app" | "public" | "auth";
  built: boolean;
}

const r = (ids: string, name: string, path: string, layout: "app" | "public" | "auth", built = false): RouteEntry => ({ ids: ids.split(", "), name, path, layout, built });

export const routes: RouteEntry[] = [
  // Public
  r("P1", "Homepage", "/", "public"),
  r("P2", "Product how it works", "/how-it-works/[product]", "public"),
  r("P3", "Log in: account number", "/login", "auth", true),
  r("P4", "Log in: one-time code", "/login/code", "auth", true),
  r("P5", "No phone on file", "/login/no-phone", "auth", true),
  r("P6", "Paused (too many tries)", "/login/paused", "auth", true),
  r("P7", "Find your account number", "/login/account-number", "auth", true),
  r("P8", "Open an account hand-off", "/open-account", "auth", true),
  r("P9", "Help", "/help", "app"),
  r("P10", "Branch finder", "/branches", "public"),
  r("P11", "Terms", "/terms", "public"),
  r("P11", "Privacy", "/privacy", "public"),
  r("P12", "Logged out", "/logged-out", "auth", true),
  r("P13", "Error page", "/error", "public"),
  // Signed in: dashboard and loans
  r("D1", "Home", "/home", "app", true),
  r("D3", "Understanding your score", "/score", "app", true),
  r("D4", "Loans overview", "/loans", "app"),
  r("D6", "Payment history", "/loans/history", "app"),
  r("D5", "Loan detail", "/loans/[id]", "app"),
  r("D7", "Statement", "/loans/[id]/statement", "app"),
  r("D8", "Make a payment", "/loans/[id]/pay", "app"),
  r("D9", "Repay early", "/loans/[id]/repay-early", "app"),
  r("D10", "Profile", "/profile", "app", true),
  r("D11", "Notifications", "/notifications", "app"),
  r("D12", "Settings", "/settings", "app"),
  r("D13", "Manage consents", "/settings/consents", "app"),
  r("D14", "Complaint", "/help/complaint", "app"),
  // Signed in: application
  r("A1", "Consent", "/apply/consent", "app"),
  r("A2", "Choose a loan", "/apply/product", "app"),
  r("A3", "Amount", "/apply/amount", "app"),
  r("A4", "Confirm details", "/apply/details", "app"),
  r("A5", "Identity check", "/apply/identity", "app"),
  r("A6", "Documents", "/apply/documents", "app"),
  r("A7", "Offer", "/apply/offer", "app"),
  r("A8", "Accept: one-time code", "/apply/accept", "app"),
  r("A9", "Processing", "/apply/processing", "app"),
  r("A10", "Approved: money sent", "/apply/done", "app"),
  r("A11, A12", "Referred and declined", "/apply/decision", "app"),
  r("A13", "Deferred", "/apply/deferred", "app"),
  r("A14", "Application status", "/application", "app"),
];

const dynamic = (p: string) => (p.match(/\[/g) ?? []).length;
const patterns = routes
  .map((route) => ({ route, re: new RegExp(`^${route.path.replace(/\[[^\]]+\]/g, "[^/]+")}$`) }))
  .sort((a, b) => dynamic(a.route.path) - dynamic(b.route.path)); // static beats dynamic

/** The manifest entry for a real pathname, or undefined. */
export const matchRoute = (pathname: string): RouteEntry | undefined => {
  const clean = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  return patterns.find((p) => p.re.test(clean))?.route;
};
