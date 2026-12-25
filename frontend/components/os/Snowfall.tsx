"use client";

import type { CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { isHolidaySeason } from "@/lib/holiday-season";
import { useOSStore } from "@/store/os-store";

const FLAKE_COUNT = 60;

function createFlake(): CSSProperties {
  const size = 3 + Math.random() * 5;
  const duration = 14 + Math.random() * 12;
  return {
    left: `${Math.random() * 100}%`,
    width: size,
    height: size,
    opacity: 0.4 + Math.random() * 0.5,
    animationDuration: `${duration}s`,
    // A negative delay starts each flake mid-fall, so the sky is never empty at first.
    animationDelay: `${-Math.random() * duration}s`,
    "--snow-drift": `${Math.random() * 80 - 40}px`,
  } as CSSProperties;
}

// Built once so toggling snow or re-rendering never makes the flakes jump.
const FLAKES = Array.from({ length: FLAKE_COUNT }, createFlake);

/** Uneven top edge of the snow bank, in a 1200 x 40 box stretched to the screen width. */
const BANK_PATH =
  "M0 18 C80 6 170 8 260 17 S420 30 520 20 S690 4 790 13 S950 29 1040 19 S1150 9 1200 14 V40 H0 Z";

/** Seasonal snow over the wallpaper, behind the icons and windows. */
export function Snowfall() {
  const snowEnabled = useOSStore((s) => s.snowEnabled);
  const reduced = usePrefersReducedMotion();

  if (!snowEnabled || reduced || !isHolidaySeason(new Date())) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLAKES.map((style, i) => (
        <span
          key={i}
          // White would vanish on the light wallpaper, so light theme gets blue-grey flakes.
          className="absolute top-0 animate-snowfall rounded-full bg-slate-400 dark:bg-white"
          style={style}
        />
      ))}
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-10 w-full animate-snow-bank fill-slate-300 dark:fill-slate-200"
      >
        <path d={BANK_PATH} />
      </svg>
    </div>
  );
}
