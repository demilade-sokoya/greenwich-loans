"use client";

import Link from "next/link";
import type { NotificationsResponse } from "@/api/types";
import { useApi } from "@/api/useApi";
import { content } from "@/content";
import { BellIcon } from "./icons";

/** The unread count comes from GET /notifications. */
export function Bell() {
  const unread = useApi<NotificationsResponse>("/notifications").data?.unreadCount ?? 0;
  return (
    <Link href="/notifications" className="iconbtn" aria-label={content.shell.notifications(unread)}>
      <BellIcon />
      {unread > 0 && <span className="iconbtn__dot" data-testid="unread-dot" aria-hidden="true" />}
    </Link>
  );
}
