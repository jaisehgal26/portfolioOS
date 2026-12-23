"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useOSStore } from "@/store/os-store";
import { getAccentPreset, getWallpaperClass } from "@/data/system";
import { useGlobalShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useKonamiCode } from "@/hooks/use-konami-code";
import { BootScreen } from "./BootScreen";
import { LoginScreen } from "./LoginScreen";
import { cn } from "@/lib/utils";

const CrashScreen = lazy(() => import("./CrashScreen").then((m) => ({ default: m.CrashScreen })));

export function JaiOS() {
  const hasBooted = useOSStore((s) => s.hasBooted);
  const isLoggedIn = useOSStore((s) => s.isLoggedIn);
  const crashed = useOSStore((s) => s.crashed);
  const brightness = useOSStore((s) => s.brightness);
  const hydrate = useOSStore((s) => s.hydrate);
  const theme = useOSStore((s) => s.theme);
  const accent = useOSStore((s) => s.accent);
  const wallpaper = useOSStore((s) => s.wallpaper);
  const reducedPref = useOSStore((s) => s.reducedMotionPref);
  const addNotification = useOSStore((s) => s.addNotification);
  const liveFired = useRef(false);
  const [DesktopShell, setDesktopShell] = useState<ComponentType | null>(null);

  useGlobalShortcuts();
  useKonamiCode();

  useEffect(() => {
    hydrate();
    // Fetched while the visitor boots and logs in, so the desktop opens without a wait.
    void import("./DesktopShell").then((m) => setDesktopShell(() => m.default));
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const preset = getAccentPreset(accent);
    const root = document.documentElement.style;
    root.setProperty("--accent", theme === "dark" ? preset.dark : preset.light);
    root.setProperty("--accent-ink", theme === "dark" ? preset.dark : preset.lightInk);
  }, [accent, theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("rm-off", reducedPref);
  }, [reducedPref]);

  // A notification arrives over the session (once), so the OS feels live.
  useEffect(() => {
    if (!isLoggedIn || liveFired.current) return;
    liveFired.current = true;
    const t1 = setTimeout(
      () => addNotification({ title: "Tip — Spotlight", body: "Press ⌘K / Ctrl K to jump anywhere.", icon: "search", time: "now" }),
      9000,
    );
    return () => clearTimeout(t1);
  }, [isLoggedIn, addNotification]);

  return (
    <div className={cn("fixed inset-0 overflow-hidden", getWallpaperClass(wallpaper))}>
      {/* Depth + material: edge vignette and a faint film grain over the wallpaper. */}
      <div aria-hidden className="vignette pointer-events-none absolute inset-0" />
      <div aria-hidden className="noise pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen" />

      {brightness < 1 && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[55] bg-black transition-opacity duration-200"
          style={{ opacity: (1 - brightness) * 0.7 }}
        />
      )}

      {crashed && (
        <Suspense>
          <CrashScreen />
        </Suspense>
      )}

      <AnimatePresence mode="wait">
        {!hasBooted ? (
          <BootScreen key="boot" />
        ) : !isLoggedIn ? (
          <LoginScreen key="login" />
        ) : (
          <motion.div
            key="desktop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            {DesktopShell && <DesktopShell />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
