"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient, type ApiError } from "./client";

/** GET a path once on mount. Pass null to skip (for example before consent). refetch() starts again from loading. */
export function useApi<T>(path: string | null): { data?: T; error?: ApiError; refetch: () => void } {
  const [state, setState] = useState<{ data?: T; error?: ApiError }>({});
  const [attempt, setAttempt] = useState(0);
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
  }, [path, attempt]);
  const refetch = useCallback(() => {
    setState({});
    setAttempt((n) => n + 1);
  }, []);
  return { ...state, refetch };
}
