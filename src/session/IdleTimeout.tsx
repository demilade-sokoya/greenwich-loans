"use client";

import { useEffect, useRef, useState } from "react";
import { postAction } from "@/api/client";
import { content } from "@/content";
import { MS_PER_SECOND } from "@/lib/constants";
import { formatCountdown } from "@/lib/format";
import { useSession } from "./useSession";
import { useLogout } from "./useLogout";

const ACTIVITY = ["pointerdown", "keydown", "scroll"] as const;

/** Warns shortly before the idle limit from the Session response, then logs out. Any activity before the warning resets the clock. */
export function IdleTimeout() {
  const session = useSession();
  const logout = useLogout();
  const last = useRef(0);
  const logoutRef = useRef(logout);
  useEffect(() => {
    logoutRef.current = logout;
  });
  const warning = useRef(false);
  const [left, setLeft] = useState<number | null>(null);
  const stayRef = useRef<HTMLButtonElement>(null);
  const outRef = useRef<HTMLButtonElement>(null);
  const timeout = session?.idleTimeoutSeconds;
  const warn = session?.idleWarningSeconds;

  useEffect(() => {
    if (timeout === undefined || warn === undefined) return;
    last.current = Date.now();
    const reset = () => {
      if (!warning.current) last.current = Date.now(); // once warned, only "Stay signed in" extends
    };
    ACTIVITY.forEach((e) => document.addEventListener(e, reset, { capture: true, passive: true }));
    const id = setInterval(() => {
      const remaining = timeout - (Date.now() - last.current) / MS_PER_SECOND;
      if (remaining <= 0) {
        clearInterval(id);
        void logoutRef.current("timeout");
      } else if (remaining <= warn) {
        warning.current = true;
        setLeft(Math.ceil(remaining));
      }
    }, MS_PER_SECOND);
    return () => {
      clearInterval(id);
      ACTIVITY.forEach((e) => document.removeEventListener(e, reset, { capture: true }));
    };
  }, [timeout, warn]);

  const open = left !== null;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    stayRef.current?.focus();
    return () => before?.focus?.();
  }, [open]);

  async function stay() {
    try {
      await postAction("/auth/keepalive");
    } catch {
      return; // keep the dialog; the countdown continues
    }
    last.current = Date.now();
    warning.current = false;
    setLeft(null);
  }

  if (left === null) return null;
  const { idle } = content.auth;
  return (
    <div className="modal">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-title"
        className="modal__box"
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const to = e.shiftKey ? (document.activeElement === stayRef.current ? outRef : stayRef) : document.activeElement === outRef.current ? stayRef : outRef;
          e.preventDefault();
          to.current?.focus();
        }}
      >
        <h2 id="idle-title">{idle.title}</h2>
        <p>
          {idle.body} <strong role="timer">{formatCountdown(left)}</strong>.
        </p>
        <div className="modal__actions">
          <button ref={stayRef} type="button" className="btn btn--primary" onClick={stay}>
            {idle.stay}
          </button>
          <button ref={outRef} type="button" className="btn btn--secondary" onClick={() => void logout()}>
            {content.shell.logOut}
          </button>
        </div>
      </div>
    </div>
  );
}
