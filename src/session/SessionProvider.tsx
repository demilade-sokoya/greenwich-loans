"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { setOnSessionExpired } from "@/api/client";
import type { Customer } from "@/api/types";
import { useApi } from "@/api/useApi";
import { IdleTimeout } from "./IdleTimeout";
import { endSession, isLeaving } from "./store";
import { useSession } from "./useSession";

const noSubscribe = () => () => {};
const CustomerContext = createContext<Customer | null>(null);

function Guard({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const here = pathname + (search ? `?${search}` : "");
  const loginUrl = `/login?next=${encodeURIComponent(here)}`;
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false); // the stored session is only readable on the client

  useEffect(() => {
    if (mounted && !session && !isLeaving()) router.replace(loginUrl);
  }, [mounted, session, router, loginUrl]);

  useEffect(() => {
    setOnSessionExpired(() => {
      endSession();
      router.replace(loginUrl);
    });
  }, [router, loginUrl]);

  const { data } = useApi<Customer>(session ? "/me" : null);
  if (!session) return null;
  return (
    <CustomerContext.Provider value={data ?? null}>
      {children}
      <IdleTimeout />
    </CustomerContext.Provider>
  );
}

/** Signed-in routes only render with a session; without one the customer goes to /login?next=<here>. */
export function SessionProvider({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

/** The signed-in customer, or null while it loads. */
export const useCustomer = () => useContext(CustomerContext);
