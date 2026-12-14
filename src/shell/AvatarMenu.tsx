"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { content } from "@/content";
import { useCustomer } from "@/session/SessionProvider";
import { useLogout } from "@/session/useLogout";
import { GearIcon, HelpIcon, LogoutIcon, PersonIcon } from "./icons";

const { shell } = content;

/** Initials button that opens a menu: Profile, Settings, Help, Log out. Desktop only (hidden by CSS on mobile). */
export function AvatarMenu() {
  const customer = useCustomer();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuItems = () => [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];

  useEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function move(to: number) {
    const list = menuItems();
    list[(to + list.length) % list.length]?.focus();
  }

  function onMenuKey(e: KeyboardEvent) {
    const list = menuItems();
    const at = list.indexOf(document.activeElement as HTMLElement);
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(at + 1),
      ArrowUp: () => move(at - 1),
      Home: () => move(0),
      End: () => move(list.length - 1),
      Escape: () => {
        setOpen(false);
        button.current?.focus();
      },
      Tab: () => setOpen(false),
    };
    const run = keys[e.key];
    if (!run) return;
    if (e.key !== "Tab") e.preventDefault();
    run();
  }

  const close = () => setOpen(false);

  if (!customer) return null; // no empty circle while /me loads

  return (
    <div className="topbar__avatar" ref={root}>
      <button
        ref={button}
        type="button"
        className="avatar"
        aria-label={shell.accountMenuFor(customer.initials)}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {customer.initials}
      </button>
      {open && (
        <div ref={menu} role="menu" aria-label={shell.accountMenu} className="menu" onKeyDown={onMenuKey}>
          <Link role="menuitem" tabIndex={-1} className="menu__item" href="/profile" onClick={close}>
            <PersonIcon />
            {shell.profile}
          </Link>
          <Link role="menuitem" tabIndex={-1} className="menu__item" href="/settings" onClick={close}>
            <GearIcon />
            {shell.settings}
          </Link>
          <Link role="menuitem" tabIndex={-1} className="menu__item" href="/help" onClick={close}>
            <HelpIcon />
            {shell.help}
          </Link>
          <button
           
            role="menuitem"
            tabIndex={-1}
            type="button"
            className="menu__item"
            onClick={() => {
              close();
              logout();
            }}
          >
            <LogoutIcon />
            {shell.logOut}
          </button>
        </div>
      )}
    </div>
  );
}
