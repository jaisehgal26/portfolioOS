"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Fingerprint } from "lucide-react";
import { useOSStore } from "@/store/os-store";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { useCurrentTime } from "@/hooks/use-current-time";
import { Monogram } from "./Monogram";
import { profile } from "@/data/profile";

export function LoginScreen() {
  const login = useOSStore((s) => s.login);
  const startTour = useOSStore((s) => s.startTour);
  const reduced = usePrefersReducedMotion();
  const now = useCurrentTime();
  const [pwd, setPwd] = useState("");
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const time = now ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  const date = now ? now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) : "";

  function submit() {
    if (pwd.trim()) login();
    else setShake((n) => n + 1);
  }

  function loginAndTour() {
    login();
    startTour();
  }

  return (
    <div className="wallpaper-aurora fixed inset-0 z-[190] flex flex-col items-center justify-between px-5 py-16 sm:py-20">
      {/* Lock-screen clock */}
      <div className="text-center" suppressHydrationWarning>
        <p className="text-sm font-medium text-muted">{date}</p>
        <p className="type-hero tabular-nums" suppressHydrationWarning>{time}</p>
      </div>

      {/* User tile */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full max-w-xs flex-col items-center"
      >
        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          aria-label={`Sign in as ${profile.name}`}
          className="group flex flex-col items-center gap-3 rounded-3xl p-2 outline-none"
        >
          <span aria-hidden>
            <Monogram size="xl" className="transition-transform group-hover:scale-105 group-focus-visible:scale-105" />
          </span>
          <span className="font-display text-display-sm font-semibold text-ink">{profile.name}</span>
         
        </button>

        {/* Password field (any password works — it's a demo) */}
        <motion.div
          key={shake}
          animate={shake && !reduced ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-5 flex w-full items-center gap-2 rounded-full border border-line bg-surface/80 px-2 py-1.5 shadow-soft backdrop-blur"
        >
          <input
            ref={inputRef}
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Enter password"
            aria-label="Password"
            className="min-w-0 flex-1 bg-transparent px-2 text-sm text-ink placeholder:text-faint focus:outline-none"
          />
          <button
            type="button"
            onClick={submit}
            aria-label="Sign in"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-bg transition-transform hover:-translate-y-0.5"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>

        <p className="type-caption">Any password works</p>

        <button
          type="button"
          onClick={loginAndTour}
          className="mt-4 text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Or take the recruiter tour →
        </button>
        <Link
          href="/about"
          prefetch={false}
          className="mt-3 text-xs font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Read as a normal page
        </Link>
      </motion.div>
    </div>
  );
}
