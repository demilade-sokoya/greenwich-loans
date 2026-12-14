"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Customer } from "@/api/types";
import { useApi } from "@/api/useApi";

const CustomerContext = createContext<Customer | null>(null);

/**
 * STUB (slice 2): always treats the visitor as signed in and reads the customer from GET /me.
 * Real session handling, the idle timeout and redirects arrive in slice 3.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { data } = useApi<Customer>("/me");
  return <CustomerContext.Provider value={data ?? null}>{children}</CustomerContext.Provider>;
}

/** The signed-in customer, or null while it loads. */
export const useCustomer = () => useContext(CustomerContext);
