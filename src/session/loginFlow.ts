import type { OtpChallenge } from "@/api/types";
import { MS_PER_SECOND } from "@/lib/constants";

export type StoredChallenge = OtpChallenge & { lifetimeSeconds: number };
export interface Flow {
  accountNumber?: string;
  challenge?: StoredChallenge;
  noPhoneAccount?: string;
  paused?: { until?: string; pauseMinutes?: number };
}

export const FLOW_KEY = "greenwich-login-flow";
export const getFlow = (): Flow => {
  if (typeof sessionStorage === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(FLOW_KEY) ?? "{}") as Flow;
  } catch {
    return {};
  }
};
const put = (f: Flow) => sessionStorage.setItem(FLOW_KEY, JSON.stringify(f));

/** Keeps the challenge for the code step. `lifetimeSeconds` is how long this code lasts, worked out from the API's expiresAt. */
export const saveChallenge = (c: OtpChallenge, accountNumber: string): void =>
  put({ accountNumber, challenge: { ...c, lifetimeSeconds: Math.round((Date.parse(c.expiresAt) - Date.now()) / MS_PER_SECOND) } });
export const setNoPhone = (maskedAccount?: string): void => put({ noPhoneAccount: maskedAccount });
export const setPaused = (p: { until?: string; pauseMinutes?: number }): void => put({ paused: p });
export const clearFlow = (): void => {
  if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(FLOW_KEY);
};
