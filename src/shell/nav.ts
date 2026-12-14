import { content } from "@/content";

export interface NavItem {
  label: string;
  href: string;
  active: (pathname: string) => boolean;
}

const under = (base: string) => (p: string) => p === base || p.startsWith(`${base}/`);
const { shell } = content;

export const homeItem: NavItem = { label: shell.home, href: "/home", active: (p) => p === "/home" || p === "/score" }; // Understanding your score belongs to Home
export const loansItem: NavItem = { label: shell.loans, href: "/loans", active: under("/loans") };
/** Mobile only. Settings and Help live under Profile there. */
export const profileItem: NavItem = {
  label: shell.profile,
  href: "/profile",
  active: (p) => ["/profile", "/settings", "/help"].some((b) => under(b)(p)),
};

export const desktopNav = [homeItem, loansItem];
export const mobileNav = [homeItem, loansItem, profileItem];
