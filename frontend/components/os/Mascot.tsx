"use client";

import { animate, motion, useDragControls, useMotionValue } from "framer-motion";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { MASCOT_LINES } from "@/data/mascot";
import { useMascotColor } from "@/hooks/use-mascot-color";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useOSStore } from "@/store/os-store";
import { cn } from "@/lib/utils";
import type { LookTarget } from "./MascotCanvas";

// three.js is heavy, so it loads only once the desktop is showing.
const MascotCanvas = dynamic(() => import("./MascotCanvas"), { ssr: false });

const GREETING_DELAY_MS = 1_200;
const BUBBLE_MS = 10_000;
/** Well under the 60s screensaver, or nobody would see it doze. */
const DOZE_AFTER_MS = 20_000;
const NEAR_PX = 160;
/** Cursor distance at which the head is fully turned. */
const FULL_TURN_PX = 420;
/** Pixels per second squared. */
const GRAVITY = 2_600;
/** Closer to the left edge than this, a bubble on the left would leave the screen. */
const BUBBLE_ROOM_PX = 240;

// Module-level because Desktop remounts on every login; greet once per page load.
let hasGreeted = false;

export function Mascot() {
  const tourOpen = useOSStore((s) => s.tourOpen);
  const startTour = useOSStore((s) => s.startTour);
  const openFinderAt = useOSStore((s) => s.openFinderAt);
  const isCovered = useOSStore((s) => s.windows.some((w) => w.maximized && !w.minimized));
  const reduced = usePrefersReducedMotion();

  const accentColor = useMascotColor();

  const [turn, setTurn] = useState(0);
  const [isTalking, setIsTalking] = useState(false);
  const [isDozing, setIsDozing] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const [isNearLeft, setIsNearLeft] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const mascotRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const dozeTimer = useRef<number | undefined>(undefined);

  const areaRef = useRef<HTMLDivElement>(null);
  const wasDragged = useRef(false);
  const hasMoved = useRef(false);
  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const lookRef = useRef<LookTarget>({ x: 0, y: 0 });

  const { text, action } = MASCOT_LINES[turn % MASCOT_LINES.length];

  const isGreeting = isTalking && turn === 0;

  const handleUnsupported = useCallback(() => setIsSupported(false), []);

  const stayAwake = useCallback(() => {
    if (reduced) return;
    setIsDozing(false);
    window.clearTimeout(dozeTimer.current);
    dozeTimer.current = window.setTimeout(() => setIsDozing(true), DOZE_AFTER_MS);
  }, [reduced]);

  useEffect(() => {
    if (tourOpen) {
      // The tour is its own introduction.
      hasGreeted = true;
      setIsTalking(false);
      return;
    }
    stayAwake();
    if (hasGreeted) return;
    const timer = window.setTimeout(() => {
      hasGreeted = true;
      setIsTalking(true);
      stayAwake();
    }, GREETING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [tourOpen, stayAwake]);

  useEffect(() => {
    if (!isTalking) return;
    const timer = window.setInterval(() => {
      const isInUse = bubbleRef.current?.matches(":hover, :focus-within");
      if (!isInUse) setIsTalking(false);
    }, BUBBLE_MS);
    return () => window.clearInterval(timer);
  }, [turn, isTalking]);

  useEffect(() => {
    if (reduced) {
      lookRef.current = { x: 0, y: 0 };
      setIsDozing(false);
      return;
    }

    function onPointerMove(e: PointerEvent) {
      if (!mascotRef.current) return;
      const box = mascotRef.current.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      const scale = 1 / Math.max(distance, FULL_TURN_PX);
      lookRef.current = { x: dx * scale, y: -dy * scale };
      if (distance < NEAR_PX) stayAwake();
    }

    stayAwake();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.clearTimeout(dozeTimer.current);
    };
  }, [reduced, stayAwake]);

  // On resize framer-motion shifts draggable elements and stops their animations.
  useEffect(() => {
    function settle() {
      y.set(0);
      setIsHeld(false);
      if (!hasMoved.current) x.set(0);
    }
    window.addEventListener("resize", settle);
    return () => window.removeEventListener("resize", settle);
  }, [x, y]);

  function handlePointerDown(e: React.PointerEvent) {
    wasDragged.current = false;
    // Grabbing it mid-fall would cancel the fall and leave it floating.
    if (!isHeld) dragControls.start(e);
  }

  function handleDragStart() {
    wasDragged.current = true;
    hasMoved.current = true;
    setIsHeld(true);
    setIsTalking(false);
  }

  function handleDragEnd() {
    const left = mascotRef.current?.getBoundingClientRect().left ?? 0;
    setIsNearLeft(left < BUBBLE_ROOM_PX);
    animate(y, 0, {
      ease: "easeIn",
      duration: reduced ? 0 : Math.sqrt((2 * Math.abs(y.get())) / GRAVITY),
      onComplete: () => setIsHeld(false),
    });
  }

  function handleMascotClick(e: React.MouseEvent) {
    // Releasing a drag also fires a click; keyboard clicks have a detail of 0.
    if (wasDragged.current && e.detail > 0) return;
    setTurn((t) => t + 1);
    setIsTalking(true);
    stayAwake();
  }

  function handleAction() {
    if (!action) return;
    if (action.target === "tour") startTour();
    else openFinderAt(action.target);
    setIsTalking(false);
  }

  // Without WebGL there is nothing to draw, so no speech bubble either.
  // During the tour the robot is busy guiding (see TourGuide).
  if (!isSupported || tourOpen) return null;

  return (
    // The area it can be dragged around in; its bottom edge is the floor.
    // No z-index: the window layer (z-20) must cover the mascot.
    <div ref={areaRef} className="pointer-events-none absolute inset-x-0 bottom-4 top-11">
      <motion.div
        drag
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={areaRef}
        dragElastic={0}
        dragMomentum={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        style={{ x, y }}
        // Centred on the widget column.
        className="pointer-events-auto absolute bottom-0 right-[76px]"
      >
        <button
          ref={mascotRef}
          type="button"
          onPointerDown={handlePointerDown}
          onClick={handleMascotClick}
          onFocus={stayAwake}
          aria-label="Talk to the JaiOS robot"
          className="relative block h-48 w-36 origin-bottom cursor-grab touch-none select-none active:cursor-grabbing [@media(max-height:866px)]:scale-75"
        >
          <span
            aria-hidden
            className={cn(
              "absolute inset-x-7 bottom-0 h-3 rounded-full bg-black/20 blur-[5px] transition-opacity",
              isHeld && "opacity-0",
            )}
          />
          {/* Wider than the button so outstretched arms are not cut off. */}
          <span aria-hidden className="pointer-events-none absolute -inset-x-6 inset-y-0">
            <MascotCanvas
              lookRef={lookRef}
              isDozing={isDozing}
              isHeld={isHeld}
              isWaving={isGreeting}
              isCovered={isCovered}
              hopCount={turn}
              accentColor={accentColor}
              reduced={reduced}
              onUnsupported={handleUnsupported}
            />
          </span>
        </button>

        {/* Always mounted so the live region exists before its text changes. */}
        <div
          ref={bubbleRef}
          className={
            isTalking
              ? cn(
                  "card absolute bottom-16 w-56 animate-fade-in p-3.5 [@media(max-height:866px)]:bottom-8",
                  isNearLeft
                    ? "left-full rounded-bl-md [@media(max-height:866px)]:-ml-4"
                    : "right-full rounded-br-md [@media(max-height:866px)]:-mr-4",
                )
              : "sr-only"
          }
        >
          <p role="status" className="pr-6 text-sm leading-snug text-ink">
            {isTalking && text}
          </p>
          {isTalking && action && (
            <button
              type="button"
              onClick={handleAction}
              className="mt-2.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-bg"
            >
              {action.label}
            </button>
          )}
          {isTalking && (
            <button
              type="button"
              onClick={() => setIsTalking(false)}
              aria-label="Close message"
              className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full text-faint hover:bg-ink/5 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
