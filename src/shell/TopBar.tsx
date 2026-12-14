"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { content } from "@/content";
import { AvatarMenu } from "./AvatarMenu";
import { Bell } from "./Bell";
import { Logo } from "./Logo";
import { desktopNav } from "./nav";
import { SkipLink } from "./SkipLink";

function Links({ pathname }: { pathname: string }) {
  return (
    <nav aria-label={content.shell.navMain} className="topbar__nav">
      {desktopNav.map((item) => (
        <Link key={item.href} href={item.href} className="navlink" aria-current={item.active(pathname) ? "page" : undefined}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
const CurrentLinks = () => <Links pathname={usePathname()} />;

/** Mobile: logo and bell. From 960px: logo, Home and Loans, bell and the avatar menu. */
export function TopBar() {
  return (
    <header className="topbar">
      <SkipLink />
      <Logo href="/home" label={content.shell.logoToHome} />
      <Suspense fallback={<Links pathname="" />}>
        <CurrentLinks />
      </Suspense>
      <div className="topbar__actions">
        <Bell />
        <AvatarMenu />
      </div>
    </header>
  );
}
