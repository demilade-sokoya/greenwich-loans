"use client";

import Link from "next/link";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { useCustomer } from "@/session/SessionProvider";
import { useLogout } from "@/session/useLogout";
import { ChevronIcon, GearIcon, HelpIcon, LogoutIcon } from "@/shell/icons";

export default function ProfilePage() {
  const customer = useCustomer();
  const logout = useLogout();
  return (
    <div className="profile">
      <div className="profile__head">
        <span className="avatar avatar--lg" aria-hidden="true">
          {customer?.initials}
        </span>
        <div>
          <h1 className="profile__name">{customer?.fullName ?? content.shell.profile}</h1>
          {customer && <p className="profile__meta">{content.profile.meta(customer.maskedAccount, customer.maskedPhone)}</p>}
        </div>
      </div>
      <nav aria-label={content.shell.profile} className="card list">
        <Link href="/settings" className="list__item">
          <GearIcon />
          <span>{content.shell.settings}</span>
          <ChevronIcon />
        </Link>
        <Link href="/help" className="list__item">
          <HelpIcon />
          <span>{content.shell.help}</span>
          <ChevronIcon />
        </Link>
      </nav>
      <Button variant="secondary" full onClick={() => logout()}>
        <LogoutIcon />
        {content.shell.logOut}
      </Button>
    </div>
  );
}
