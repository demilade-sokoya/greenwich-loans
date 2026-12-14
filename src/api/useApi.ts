"use client";

import { useEffect, useState } from "react";
import { apiClient, type ApiError } from "./client";

/** GET a path once on mount. Pass null to skip (for example before consent). */
export function useApi<T>(path: string | null): { data?: T; error?: ApiError } {
  const [state, setState] = useState<{ data?: T; error?: ApiError }>({});
  useEffect(() => {
    if (!path) return;
    let live = true;
    apiClient<T>(path).then(
      (data) => live && setState({ data }),
      (error: ApiError) => live && setState({ error }),
    );
    return () => {
      live = false;
    };
  }, [path]);
  return state;
}
