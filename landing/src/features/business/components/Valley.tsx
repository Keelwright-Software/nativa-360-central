"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { animateValley } from "./animateValley";

gsap.registerPlugin(useGSAP);

type Depth = "far" | "mid" | "near";

/**
 * Capsules around the jar: position in % of the scene, initial rotation and
 * depth. As in a product photo, the far ones and the near one are blurred and
 * only the middle ones stay sharp, at the same distance as the jar.
 */
export const CAPSULES: readonly { x: number; y: number; rotation: number; depth: Depth }[] = [
  { x: 22, y: 30, rotation: -35, depth: "far" },
  { x: 74, y: 24, rotation: 50, depth: "mid" },
  { x: 16, y: 62, rotation: 20, depth: "mid" },
  { x: 82, y: 58, rotation: -60, depth: "near" },
  { x: 30, y: 82, rotation: 75, depth: "mid" },
  { x: 68, y: 86, rotation: -15, depth: "far" },
];

/**
 * A two-piece gelatin capsule: the white body and the colored cap, slightly
 * wider, fitted on top. The highlight above and the shadow below give it
 * volume. It is drawn once and every capsule reuses it with <use>.
 */
function CapsuleShape() {
  return (
    <svg className="valley__defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="capsule-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="capsule__tone capsule__tone--light" />
          <stop offset="0.45" className="capsule__tone capsule__tone--mid" />
          <stop offset="1" className="capsule__tone capsule__tone--dark" />
        </linearGradient>
        <linearGradient id="capsule-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="capsule__tone capsule__tone--white" />
          <stop offset="0.55" className="capsule__tone capsule__tone--mist" />
          <stop offset="1" className="capsule__tone capsule__tone--shadow" />
        </linearGradient>
        <linearGradient id="capsule-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="capsule__tone capsule__tone--white" stopOpacity="0" />
          <stop offset="0.3" className="capsule__tone capsule__tone--white" stopOpacity="0.85" />
          <stop offset="0.75" className="capsule__tone capsule__tone--white" stopOpacity="0.6" />
          <stop offset="1" className="capsule__tone capsule__tone--white" stopOpacity="0" />
        </linearGradient>
        <symbol id="capsule" viewBox="0 0 100 40">
          <path d="M44 3h37a17 17 0 0 1 0 34H44Z" fill="url(#capsule-body)" />
          <path d="M56 1H20a19 19 0 0 0 0 38h36Z" fill="url(#capsule-cap)" />
          <path d="M56 1.5v37" className="capsule__seam" />
          <rect x="9" y="7" width="84" height="5" rx="2.5" fill="url(#capsule-shine)" />
          <path d="M14 31.5q36 4.5 72 0" className="capsule__reflection" />
        </symbol>
      </defs>
    </svg>
  );
}

/** Real photo of a product sold in the store, with a transparent background. */
export const JAR_PHOTO = "/products/bisglicinato-magnesio.webp";

/** With more letters than "Nativa", the first part uses a smaller size so it does not cover the jar. */
const LARGE_TITLE_MAX_LETTERS = 7;

/** "Nativa 360" → ["Nativa", "360"]: the name is split around the jar. */
export function splitName(name: string): [string, string] {
  const cut = name.trim().lastIndexOf(" ");
  if (cut < 0) return [name.trim(), ""];
  return [name.slice(0, cut).trim(), name.slice(cut + 1).trim()];
}

type Props = Readonly<{ name: string; description: string | null }>;

/**
 * HU-01: business introduction. The Pérez Zeledón valley at dawn, with the
 * photo of a store product in the center. The visuals are decorative
 * (aria-hidden); the name and the description are real text.
 */
export function Valley({ name, description }: Props) {
  const root = useRef<HTMLElement>(null);
  const [left, right] = splitName(name);

  useGSAP(
    () => {
      if (!root.current) return;
      const mm = animateValley(root.current);
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="business-title" className="valley">
      <div className="valley__sky" aria-hidden="true" />

      <svg
        className="valley__hills"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          data-layer="back"
          className="valley__hill valley__hill--back"
          d="M0 190C120 160 210 92 330 104S520 178 640 150 820 58 960 70 1150 160 1270 142 1400 96 1440 100V400H0Z"
        />
        <path
          data-layer="mid"
          className="valley__hill valley__hill--mid"
          d="M0 262C150 236 250 186 390 196S600 262 760 246 980 168 1130 176 1340 240 1440 228V400H0Z"
        />
        <path
          data-layer="front"
          className="valley__hill valley__hill--front"
          d="M0 318C180 300 320 270 470 282S760 336 940 322 1220 276 1440 290V400H0Z"
        />
      </svg>

      <div className="valley__scene" aria-hidden="true">
        <CapsuleShape />
        {CAPSULES.map((capsule) => (
          <span
            key={`${capsule.x}-${capsule.y}`}
            data-capsule
            className={`capsule capsule--${capsule.depth}`}
            style={{
              left: `${capsule.x}%`,
              top: `${capsule.y}%`,
              rotate: `${capsule.rotation}deg`,
            }}
          >
            <svg viewBox="0 0 100 40" focusable="false">
              <use href="#capsule" />
            </svg>
          </span>
        ))}

        <div data-jar className="jar">
          <div data-jar-enter>
            <Image
              src={JAR_PHOTO}
              alt=""
              width={1024}
              height={1536}
              preload
              sizes="(max-width: 767px) 220px, 350px"
              className="jar__photo"
            />
          </div>
        </div>
      </div>

      <div className="valley__text">
        <h1
          id="business-title"
          className={
            left.length > LARGE_TITLE_MAX_LETTERS
              ? "valley__name valley__name--long"
              : "valley__name"
          }
        >
          <span data-word="left">
            <span data-enter>{left}</span>
          </span>{" "}
          {right ? (
            <span data-word="right">
              <span data-enter>{right}</span>
            </span>
          ) : null}
        </h1>
        <div data-footer className="valley__footer">
          {description ? <p className="valley__description">{description}</p> : null}
          <a href="#contacto" className="valley__link">
            Cómo llegar
          </a>
        </div>
      </div>

      <div data-mist className="valley__mist" aria-hidden="true" />
    </section>
  );
}
