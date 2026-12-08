import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * GSAP is mocked: the test checks the choreography (what is animated and with
 * which ScrollTrigger), not the pixels, which are checked in the browser.
 */
const { gsapMock, timelines, conditions } = vi.hoisted(() => {
  const timelines: { vars: Record<string, unknown>; steps: unknown[][] }[] = [];
  const conditions: { add?: (context: { conditions: object }) => void } = {};
  const gsapMock = {
    registerPlugin: vi.fn(),
    matchMedia: vi.fn(() => ({
      add: vi.fn((_queries: object, fn: (context: { conditions: object }) => void) => {
        conditions.add = fn;
      }),
      revert: vi.fn(),
    })),
    utils: { selector: vi.fn(() => (selector: string) => selector) },
    timeline: vi.fn((vars: Record<string, unknown>) => {
      const record = { vars, steps: [] as unknown[][] };
      timelines.push(record);
      const chain = {
        from: (...step: unknown[]) => {
          record.steps.push(["from", ...step]);
          return chain;
        },
        to: (...step: unknown[]) => {
          record.steps.push(["to", ...step]);
          return chain;
        },
      };
      return chain;
    }),
  };
  return { gsapMock, timelines, conditions };
});

vi.mock("gsap", () => ({ gsap: gsapMock }));
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: { name: "ScrollTrigger" } }));

const { animateValley, CONDITIONS } = await import("./animateValley");

beforeEach(() => {
  timelines.length = 0;
});

describe("animateValley (HU-01)", () => {
  it("registers ScrollTrigger and uses matchMedia scoped to the section", () => {
    const root = document.createElement("section");

    const mm = animateValley(root);

    expect(gsapMock.registerPlugin).toHaveBeenCalledWith({ name: "ScrollTrigger" });
    expect(gsapMock.matchMedia).toHaveBeenCalledWith(root);
    expect(mm.add).toHaveBeenCalledWith(CONDITIONS, expect.any(Function));
    expect(CONDITIONS.motion).toBe("(prefers-reduced-motion: no-preference)");
  });

  it("with prefers-reduced-motion nothing is animated", () => {
    animateValley(document.createElement("section"));

    conditions.add?.({ conditions: { motion: false, mobile: false } });

    expect(timelines).toHaveLength(0);
  });

  it("on desktop: entrance on load and the jar tied to the scroll", () => {
    const root = document.createElement("section");
    animateValley(root);

    conditions.add?.({ conditions: { motion: true, mobile: false } });

    const [enter, scroll] = timelines;
    expect(enter?.steps.map((step) => step[1])).toEqual([
      "[data-jar-enter]",
      "[data-enter]",
      "[data-capsule]",
    ]);
    expect(scroll?.vars.scrollTrigger).toEqual({
      trigger: root,
      start: "top top",
      end: "+=120%",
      pin: true,
      scrub: 1,
    });
    expect(scroll?.steps[0]).toEqual([
      "to",
      "[data-jar]",
      { yPercent: 16, rotate: -8, scale: 0.85 },
      0,
    ]);
    const capsules = scroll?.steps.find((step) => step[1] === "[data-capsule]")?.[2] as {
      x: (i: number) => number;
    };
    expect([capsules.x(0), capsules.x(1)]).toEqual([-160, 160]);
  });

  it("on mobile the scroll distance is shorter", () => {
    animateValley(document.createElement("section"));

    conditions.add?.({ conditions: { motion: true, mobile: true } });

    expect(timelines[1]?.vars.scrollTrigger).toMatchObject({ end: "+=70%" });
    expect(timelines[1]?.steps[0]).toEqual([
      "to",
      "[data-jar]",
      { yPercent: 8, rotate: -8, scale: 0.85 },
      0,
    ]);
  });
});
