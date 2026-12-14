import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { axe } from "vitest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HIDE_SCORE_AFTER_MS } from "@/lib/constants";
import { markerFraction, pointOnArc } from "@/lib/score";
import { creditScore } from "@/mocks/fixtures/base";
import { cssRule } from "@/test/css";
import { renderShell } from "@/test/render";
import { requests } from "@/test/scenario";
import { ScoreCard } from "./ScoreCard";

let frames: FrameRequestCallback[] = [];
let hideTimers: (() => void)[] = [];
const realSetTimeout = globalThis.setTimeout;

const motion = (reduced: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"), media: query, addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {}, onchange: null, dispatchEvent: () => false,
  }));
const frame = (t: number) =>
  act(() => {
    const queued = frames;
    frames = [];
    queued.forEach((cb) => cb(t));
  });
const hide = () => act(() => hideTimers.splice(0).forEach((fn) => fn()));

beforeEach(() => {
  frames = [];
  hideTimers = [];
  motion(true);
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => frames.push(cb));
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  vi.spyOn(globalThis, "setTimeout").mockImplementation(((fn: () => void, ms?: number, ...rest: unknown[]) => {
    if (ms === HIDE_SCORE_AFTER_MS) {
      hideTimers.push(fn);
      return 0 as unknown as ReturnType<typeof setTimeout>;
    }
    return realSetTimeout(fn, ms, ...rest);
  }) as typeof setTimeout);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const card = async () => {
  renderShell(<ScoreCard />, { path: "/home" });
  return screen.getByRole("region", { name: "Credit score" });
};
const reveal = async () => {
  const region = await card();
  await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
  await within(region).findByRole("img", { name: /^Credit score 712/ });
  return region;
};
const scoreRequests = () => requests().filter((r) => r === "GET /credit-score");
const num = (el: HTMLElement) => Number(el.querySelector(".score__number")!.textContent);

describe("D2 blurred (scenario A)", () => {
  it("is a blurred placeholder with no score in the DOM and no request made", async () => {
    const region = await card();
    expect(within(region).getByRole("button", { name: "Show my score" })).toBeInTheDocument();
    expect(within(region).getByText("Hidden for your privacy")).toBeInTheDocument();
    expect(region.textContent).not.toMatch(/\d{3}/);
    expect(within(region).queryByRole("img")).not.toBeInTheDocument();
    expect(within(region).queryByText("Your score")).not.toBeInTheDocument();
    await new Promise((r) => realSetTimeout(r, 50));
    expect(scoreRequests()).toEqual([]);
  });

  it("the Show button is a real button, at least 44px tall, and the blurred art is hidden from assistive tech", async () => {
    const region = await card();
    expect(within(region).getByRole("button", { name: "Show my score" }).tagName).toBe("BUTTON");
    expect(cssRule("styles/score.css", ".score__show")).toMatch(/min-height:\s*var\(--target-min\)/);
    expect(region.querySelector(".score__art")).toHaveAttribute("aria-hidden", "true");
  });

  it("tells the customer it hides again, with the seconds taken from the one timer constant", async () => {
    const region = await card();
    expect(within(region).getByText(`Hides again ${HIDE_SCORE_AFTER_MS / 1000} seconds after you reveal it.`)).toBeInTheDocument();
  });
});

describe("D2 reveal", () => {
  it("fetches /credit-score once and shows score, band chip, updated date and source from the API", async () => {
    const region = await reveal();
    expect(scoreRequests()).toHaveLength(1);
    expect(num(region)).toBe(creditScore.score);
    const chip = region.querySelector(".score__band")!;
    expect(chip).toHaveTextContent("Good");
    expect(chip.compareDocumentPosition(region.querySelector(".score__number")!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy(); // chip comes after the number
    expect(within(region).getByText(/Updated 1 Dec 2026/)).toBeInTheDocument();
    expect(within(region).getByText(/Credit bureau/)).toBeInTheDocument();
  });

  it("the band chip is tinted by the band's tokens, and carries a text label", async () => {
    const region = await reveal();
    const chip = region.querySelector<HTMLElement>(".score__band")!;
    expect(chip.style.getPropertyValue("--b-tint")).toBe("var(--band-good-tint)");
    expect(chip.style.getPropertyValue("--b-text")).toBe("var(--band-good-text)");
    expect(cssRule("styles/score.css", ".score__band")).toMatch(/var\(--b-tint\)/);
  });

  it("a second click while loading does not send a second request", async () => {
    const region = await card();
    const button = within(region).getByRole("button", { name: "Show my score" });
    await userEvent.dblClick(button);
    await within(region).findByRole("img", { name: /^Credit score 712/ });
    expect(scoreRequests()).toHaveLength(1);
  });
});

describe("D2 animation", () => {
  it("counts up and moves the marker, ending on the API score", async () => {
    motion(false);
    const region = await card();
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    await within(region).findByRole("img", { name: /^Credit score 712/ });
    const marker = () => region.querySelector("[data-marker]")!;
    expect(num(region)).toBe(creditScore.min);
    const start = Number(marker().getAttribute("cx"));
    await waitFor(() => expect(frames.length).toBeGreaterThan(0));
    await frame(0);
    await frame(800);
    const mid = num(region);
    expect(mid).toBeGreaterThan(creditScore.min);
    expect(mid).toBeLessThan(creditScore.score);
    expect(Number(marker().getAttribute("cx"))).toBeGreaterThan(start);
    await frame(100_000);
    expect(num(region)).toBe(creditScore.score);
    const end = pointOnArc(markerFraction(creditScore.score, creditScore.bands));
    expect(Number(marker().getAttribute("cx"))).toBeCloseTo(end.x, 0);
    expect(Number(marker().getAttribute("cy"))).toBeCloseTo(end.y, 0);
  });

  it("with prefers-reduced-motion the final state shows at once and no frame is requested", async () => {
    const region = await reveal();
    expect(num(region)).toBe(creditScore.score);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
  });
});

describe("D2 gauge", () => {
  it("is an image named with the score, max and band, and the number and label are visible text", async () => {
    const region = await reveal();
    const gauge = within(region).getByRole("img", { name: "Credit score 712 out of 850, Good" });
    expect(gauge.textContent).toContain(String(creditScore.min));
    expect(gauge.textContent).toContain(String(creditScore.max));
    expect(num(region)).toBe(712);
    expect(region.querySelector(".score__band")).toHaveTextContent("Good");
  });

  it("uses min and max from the API", async () => {
    renderShell(<ScoreCard />, { override: [http.get("/api/credit-score", () => HttpResponse.json({ ...creditScore, score: 640, max: 900 }))] });
    const region = screen.getByRole("region", { name: "Credit score" });
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    expect(await within(region).findByRole("img", { name: "Credit score 640 out of 900, Fair" })).toBeInTheDocument();
  });

  it("draws one unfilled track and one fill per band; fills follow the score and use band tokens", async () => {
    const region = await reveal();
    const tracks = region.querySelectorAll(".gauge__track");
    const fills = region.querySelectorAll<SVGPathElement>(".gauge__fill");
    expect(tracks).toHaveLength(creditScore.bands.length);
    expect(fills).toHaveLength(creditScore.bands.length);
    creditScore.bands.forEach((b, i) => expect(fills[i].style.getPropertyValue("--b-fill")).toBe(`var(--band-${b.id}-fill)`));
    expect(fills[0]).toHaveAttribute("stroke-dasharray", expect.stringMatching(/^1 /)); // Poor full
    expect(fills[4]).toHaveAttribute("stroke-dasharray", expect.stringMatching(/^0 /)); // Excellent empty
    expect(cssRule("styles/score.css", ".gauge__track")).toMatch(/var\(--band-unfilled\)/);
    expect(cssRule("styles/score.css", ".gauge__track")).toMatch(/stroke-linecap:\s*round/);
    expect(cssRule("styles/score.css", ".gauge__fill")).toMatch(/stroke-linecap:\s*round/);
  });

  it("the marker is white with a stroke in the band colour", async () => {
    const region = await reveal();
    const marker = region.querySelector<SVGCircleElement>("[data-marker]")!;
    expect(marker.style.getPropertyValue("--b-fill")).toBe("var(--band-good-fill)");
    expect(cssRule("styles/score.css", ".gauge__marker")).toMatch(/stroke:\s*var\(--b-fill\)/);
  });
});

describe("D2 band list", () => {
  it("lists Excellent down to Poor from the API, with a dot per row and a 'Your score' badge on the matching one", async () => {
    const region = await reveal();
    const rows = within(within(region).getByRole("list", { name: "Score bands" })).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining("Excellent"), expect.stringContaining("Very good"), expect.stringContaining("Good"), expect.stringContaining("Fair"), expect.stringContaining("Poor"),
    ]);
    expect(rows[0]).toHaveTextContent("800–850");
    expect(rows.every((r) => r.querySelector(".band__dot"))).toBe(true);
    const badges = within(region).getAllByText("Your score");
    expect(badges).toHaveLength(1);
    expect(rows[2]).toContainElement(badges[0]);
    expect(rows[0].style.getPropertyValue("--b-tint")).toBe("var(--band-excellent-tint)");
    expect(cssRule("styles/score.css", ".band")).not.toMatch(/border-left/);
  });
});

describe("D2 re-hide", () => {
  it("re-blurs after the timer, removes the score from the DOM and puts focus on the Show button", async () => {
    const region = await reveal();
    expect(hideTimers).toHaveLength(1);
    hide();
    expect(region.textContent).not.toMatch(/\d{3}/);
    expect(within(region).queryByRole("img")).not.toBeInTheDocument();
    expect(within(region).queryByText("Your score")).not.toBeInTheDocument();
    expect(within(region).getByRole("button", { name: "Show my score" })).toHaveFocus();
  });

  it("revealing again in the same page view reuses the data: no second request (decision: no refetch until the page is reloaded)", async () => {
    const region = await reveal();
    hide();
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    expect(await within(region).findByRole("img", { name: /^Credit score 712/ })).toBeInTheDocument();
    expect(scoreRequests()).toHaveLength(1);
    expect(hideTimers).toHaveLength(1); // a fresh 10 seconds
  });

  it("a timer left over from an earlier reveal can't hide a newer one", async () => {
    const region = await reveal();
    const old = [...hideTimers];
    hide();
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    await within(region).findByRole("img", { name: /^Credit score 712/ });
    act(() => old.forEach((fn) => fn()));
    expect(within(region).getByRole("img", { name: /^Credit score 712/ })).toBeInTheDocument();
  });

  it("announces the reveal politely", async () => {
    const region = await reveal();
    expect(within(region).getByRole("status")).toHaveTextContent(/showing/i);
  });
});

describe("D2 errors", () => {
  it("shows a calm message with Try again, keeps the blur, and recovers", async () => {
    let fail = true;
    renderShell(<ScoreCard />, { override: [http.get("/api/credit-score", () => (fail ? HttpResponse.json({ code: "server_error" }, { status: 500 }) : HttpResponse.json(creditScore)))] });
    const region = screen.getByRole("region", { name: "Credit score" });
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    const alert = await within(region).findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load your score");
    expect(region.textContent).not.toMatch(/\d{3}/);
    expect(region.querySelector(".score__art")).toBeInTheDocument();
    fail = false;
    await userEvent.click(within(region).getByRole("button", { name: "Try again" }));
    expect(await within(region).findByRole("img", { name: /^Credit score 712/ })).toBeInTheDocument();
    expect(within(region).queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("D2 link and accessibility", () => {
  it("links to Understanding your score at /score", async () => {
    const region = await card();
    expect(within(region).getByRole("link", { name: /Understanding your score/ })).toHaveAttribute("href", "/score");
  });

  it("passes axe blurred and revealed", async () => {
    const region = await card();
    expect(await axe(region)).toHaveNoViolations();
    await userEvent.click(within(region).getByRole("button", { name: "Show my score" }));
    await within(region).findByRole("img", { name: /^Credit score 712/ });
    expect(await axe(region)).toHaveNoViolations();
  });
});
