import { REQUEST_TIMEOUT_MS } from "@/lib/constants";
import type { ApiErrorBody } from "./types";

export class ApiError extends Error {
  [extra: string]: unknown; // attemptsLeft, until, ...
  constructor(
    public status: number,
    public code: string,
    message?: string,
    extra: Record<string, unknown> = {},
  ) {
    super(message ?? code);
    this.name = "ApiError";
    Object.assign(this, extra);
  }
}

let session: string | null = null;
let onSessionExpired: () => void = () => {};

export const setSession = (token: string | null) => {
  session = token;
};
/** Wired up for real in slice 3 (login and session handling). */
export const setOnSessionExpired = (fn: () => void) => {
  onSessionExpired = fn;
};

let gate: Promise<unknown> | null = null;
/** Requests wait for this promise first. Dev mocks use it to hold requests until the MSW worker is running. */
export const setRequestGate = (p: Promise<unknown> | null) => {
  gate = p;
};

const baseUrl = () => process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";
const resolve = (path: string) => {
  const url = `${baseUrl()}${path}`;
  return typeof location === "undefined" ? url : new URL(url, location.href).href;
};

export interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function apiClient<T>(path: string, init: RequestOptions = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (session) headers.set("Authorization", `Bearer ${session}`);
  if (init.body !== undefined) headers.set("Content-Type", "application/json");

  await gate;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), init.timeoutMs ?? REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(resolve(path), {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: ctrl.signal,
    });
  } catch {
    throw ctrl.signal.aborted
      ? new ApiError(0, "timeout", "The request took too long.")
      : new ApiError(0, "network", "Could not reach the server.");
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (res.ok) return data as T;

  const { code, message, ...extra } = (data && typeof data === "object" ? data : {}) as Partial<ApiErrorBody>;
  if (res.status === 401 && code === "session_expired") onSessionExpired();
  throw new ApiError(res.status, code ?? "unknown", message, extra);
}

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); // randomUUID needs a secure context
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

// Same key on retry after a timeout or 5xx; new key after success or a definite 4xx.
const keys = new Map<string, string>();
const inFlight = new Map<string, Promise<unknown>>();

/** POST that records a customer action. Safe to retry; a second identical call while one is in flight shares it. */
export function postAction<T>(path: string, body?: unknown, opts: { timeoutMs?: number } = {}): Promise<T> {
  const id = `${path}|${JSON.stringify(body ?? null)}`;
  const running = inFlight.get(id);
  if (running) return running as Promise<T>;

  const key = keys.get(id) ?? uuid();
  const request = apiClient<T>(path, { method: "POST", body, headers: { "Idempotency-Key": key }, timeoutMs: opts.timeoutMs })
    .then(
      (result) => {
        keys.delete(id);
        return result;
      },
      (err: unknown) => {
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) keys.delete(id);
        else keys.set(id, key);
        throw err;
      },
    )
    .finally(() => inFlight.delete(id));
  inFlight.set(id, request);
  return request;
}
