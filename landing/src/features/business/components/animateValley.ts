import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** gsap.matchMedia conditions: no animation if the person turned it off. */
export const CONDITIONS = {
  motion: "(prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 767px)",
};

type Conditions = Record<keyof typeof CONDITIONS, boolean>;

/**
 * The only animated moment of the page (HU-01):
 * 1. on load, the jar rises and the name settles, only once;
 * 2. on scroll, the jar moves down, tilts and recedes, "Nativa" and "360"
 *    move apart, the capsules scatter, the hills move in layers and the mist
 *    rises until it becomes the background of "Cómo llegar".
 * With prefers-reduced-motion everything stays still and readable.
 */
export function animateValley(root: HTMLElement): gsap.MatchMedia {
  const mm = gsap.matchMedia(root);

  mm.add(CONDITIONS, (context) => {
    const { motion, mobile } = context.conditions as Conditions;
    if (!motion) return;

    const q = gsap.utils.selector(root);

    // The entrance animates an inner layer and the scroll the outer one: if both
    // touched the same property, the scroll would start from the hidden state.

    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .from(q("[data-jar-enter]"), { yPercent: 18, autoAlpha: 0, duration: 1.2 })
      .from(q("[data-enter]"), { y: 40, autoAlpha: 0, stagger: 0.12, duration: 0.9 }, "<0.25")
      .from(q("[data-capsule]"), { scale: 0, autoAlpha: 0, stagger: 0.06, duration: 0.6 }, "<0.2");

    gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: mobile ? "+=70%" : "+=120%",
          pin: true,
          scrub: 1,
        },
      })
      .to(q("[data-jar]"), { yPercent: mobile ? 8 : 16, rotate: -8, scale: 0.85 }, 0)
      .to(q('[data-word="left"]'), { xPercent: -28, autoAlpha: 0.15 }, 0)
      .to(q('[data-word="right"]'), { xPercent: 28, autoAlpha: 0.15 }, 0)
      .to(q("[data-capsule]"), { x: (i) => (i % 2 ? 160 : -160), y: -120, rotate: 220 }, 0)
      .to(q('[data-layer="back"]'), { yPercent: -6 }, 0)
      .to(q('[data-layer="mid"]'), { yPercent: -14 }, 0)
      .to(q('[data-layer="front"]'), { yPercent: -24 }, 0)
      .to(q("[data-mist]"), { yPercent: -60, autoAlpha: 1 }, 0)
      // The description fades out before the mist half covers it.
      .to(q("[data-footer]"), { autoAlpha: 0, duration: 0.2 }, 0);
  });

  return mm;
}
