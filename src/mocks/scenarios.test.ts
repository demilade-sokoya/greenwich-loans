import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { apiClient, postAction } from "@/api/client";
import type { Prequal, LoansResponse, ConsentState, OtpChallenge } from "@/api/types";
import { requests, scenario } from "@/test/scenario";
import { fixtures, SCENARIO_IDS } from "./fixtures";

const screens = fs.readFileSync(path.resolve(__dirname, "../../docs/SCREENS.md"), "utf8");
const scenariosSection = screens.split("## Scenarios")[1].split("## Screen inventory")[0];
const lettersInDocs = [...scenariosSection.matchAll(/^\| (\w+) \|/gm)].map((m) => m[1]).filter((id) => id !== "ID");

describe("fixtures", () => {
  it("SCREENS.md lists the expected scenarios", () => {
    expect(lettersInDocs).toEqual(["A", "B", "C", "D", "D2", "D3", "D4", "E", "F", "G", "H", "J", "K"]);
  });
  it("has a fixture for every scenario letter in SCREENS.md", () => {
    for (const id of lettersInDocs) expect(fixtures, `fixture ${id}`).toHaveProperty(id);
    expect([...SCENARIO_IDS].sort()).toEqual([...lettersInDocs].sort());
  });
  it("keeps money as kobo integers", () => {
    const amounts: number[] = [];
    const walk = (v: unknown) => {
      if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if (typeof o.amount === "number") amounts.push(o.amount);
        Object.values(o).forEach(walk);
      }
    };
    walk(fixtures);
    expect(amounts.length).toBeGreaterThan(20);
    expect(amounts.every(Number.isInteger)).toBe(true);
  });
  it("uses the placeholder figures from DECISIONS.md section 12", async () => {
    scenario("A");
    expect((await apiClient<LoansResponse>("/loans")).loans[0].leftToRepay.amount).toBe(30600000);
    scenario("B");
    const { totals } = await apiClient<LoansResponse>("/loans");
    expect(totals.leftToRepay.amount).toBe(43680000);
    expect(totals.dueNext30Days.amount).toBe(37140000);
  });
});

describe("scenario() handlers", () => {
  it("logs the requests made", async () => {
    scenario("A");
    await apiClient("/loans");
    expect(requests()).toEqual(["GET /loans"]);
  });

  it("A: /prequal answers because consent is on file", async () => {
    scenario("A");
    const p = await apiClient<Prequal>("/prequal");
    expect(p.products.find((x) => x.product === "digital")?.limit?.amount).toBe(15000000);
  });

  it("D: /prequal is 403 consent_required until eligibility consent is given", async () => {
    scenario("D");
    await expect(apiClient("/prequal")).rejects.toMatchObject({ status: 403, code: "consent_required" });
    const before = await apiClient<ConsentState>("/consents");
    expect(before.items.find((i) => i.id === "eligibility")?.given).toBe(false);

    await postAction("/consents", { items: ["eligibility"] });

    const after = await apiClient<ConsentState>("/consents");
    expect(after.items.find((i) => i.id === "eligibility")?.given).toBe(true);
    const p = await apiClient<Prequal>("/prequal");
    expect(p.products.find((x) => x.product === "salary")?.limit?.amount).toBe(45000000);
  });

  it("each scenario starts with fresh state", async () => {
    scenario("D");
    await postAction("/consents", { items: ["eligibility"] });
    scenario("D");
    await expect(apiClient("/prequal")).rejects.toMatchObject({ code: "consent_required" });
  });

  it("D4: salary advance is held with a reason", async () => {
    scenario("D4");
    await postAction("/consents", { items: ["eligibility"] });
    const salary = (await apiClient<Prequal>("/prequal")).products.find((x) => x.product === "salary");
    expect(salary).toMatchObject({ available: false });
    expect(salary?.heldReason).toBeTruthy();
  });

  it("B has two loans and J offers a top-up", async () => {
    scenario("B");
    expect((await apiClient<LoansResponse>("/loans")).loans).toHaveLength(2);
    scenario("J");
    const digital = (await apiClient<LoansResponse>("/loans")).loans.find((l) => l.product === "digital");
    expect(digital?.topUp).toMatchObject({ available: true });
  });

  it("D: no loans yet; C and G have an application; D has none", async () => {
    scenario("D");
    expect((await apiClient<LoansResponse>("/loans")).loans).toEqual([]);
    await expect(apiClient("/applications/current")).rejects.toMatchObject({ status: 404 });
    scenario("C");
    expect(await apiClient("/applications/current")).toMatchObject({ status: "underReview" });
    scenario("G");
    expect(await apiClient("/applications/current")).toMatchObject({ savedStep: expect.any(String) });
  });

  it("login: sends a code, then verifies it", async () => {
    scenario("A");
    const c = await postAction<OtpChallenge>("/auth/otp", { accountNumber: "0123456789" });
    expect(c.codeLength).toBe(6);
    expect(c.maskedPhone).toMatch(/\d{4}$/);
    const s = await postAction("/auth/otp/verify", { challengeId: c.challengeId, code: "123456" });
    expect(s).toHaveProperty("sessionId");
  });

  it("E: unknown account 404, wrong code counts down tries, then pauses", async () => {
    scenario("E");
    await expect(postAction("/auth/otp", { accountNumber: "0000000000" })).rejects.toMatchObject({ status: 404, code: "account_not_found" });
    const c = await postAction<OtpChallenge>("/auth/otp", { accountNumber: "0123456789" });
    await expect(postAction("/auth/otp/verify", { challengeId: c.challengeId, code: "000000" })).rejects.toMatchObject({ code: "wrong_code", attemptsLeft: 2 });
    await expect(postAction("/auth/otp/verify", { challengeId: c.challengeId, code: "000001" })).rejects.toMatchObject({ code: "wrong_code", attemptsLeft: 1 });
    await expect(postAction("/auth/otp/verify", { challengeId: c.challengeId, code: "000002" })).rejects.toMatchObject({ status: 423, code: "paused" });
  });

  it("F: no account is found for a new-to-bank customer", async () => {
    scenario("F");
    await expect(postAction("/auth/otp", { accountNumber: "0123456789" })).rejects.toMatchObject({ code: "account_not_found" });
  });
});
