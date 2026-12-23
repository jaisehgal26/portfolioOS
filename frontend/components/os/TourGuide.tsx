"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import type { TourStep } from "@/data/tour-steps";
import { useMascotColor } from "@/hooks/use-mascot-color";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { mirrored, POINT_DOWN, POINT_SIDE, POINT_UP } from "@/lib/mascot-acts";
import { cn } from "@/lib/utils";

const MascotCanvas = dynamic(() => import("./MascotCanvas"), { ssr: false });

/** "top" means the card sits above its target, so the guide points down. */
const POINT_BY_PLACEMENT = {
  top: POINT_DOWN,
  bottom: POINT_UP,
  left: POINT_SIDE,
  right: POINT_SIDE,
  center: POINT_SIDE,
};

interface TourGuideProps {
  step: TourStep;
  /** Which side of the tour card it stands on. */
  side: "left" | "right";
}

/** The mascot presenting the tour. Decorative: the card holds all the text. */
export function TourGuide({ step, side }: TourGuideProps) {
  const reduced = usePrefersReducedMotion();
  const accentColor = useMascotColor();
  const lookRef = useRef({ x: 0, y: 0 });
  const [isSupported, setIsSupported] = useState(true);
  const handleUnsupported = useCallback(() => setIsSupported(false), []);

  const script = useMemo(() => {
    const act = step.act ?? POINT_BY_PLACEMENT[step.placement];
    // Acts point to the viewer's right; from the right of the card it must point back left.
    return side === "right" ? mirrored(act) : act;
  }, [step, side]);

  if (!isSupported) return null;

  return (
    <motion.div
      aria-hidden
      layout={reduced ? false : "position"}
      transition={{ type: "spring", stiffness: 170, damping: 22 }}
      className={cn(
        "pointer-events-none absolute bottom-0 h-48 w-48",
        side === "right" ? "left-full" : "right-full",
      )}
    >
      <MascotCanvas
        lookRef={lookRef}
        isDozing={false}
        isHeld={false}
        isWaving={false}
        hopCount={0}
        script={script}
        accentColor={accentColor}
        reduced={reduced}
        onUnsupported={handleUnsupported}
      />
    </motion.div>
  );
}
