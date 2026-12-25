"use client";

import { ToastViewport } from "@/components/ui/Toast";
import { Desktop } from "./Desktop";
import { Snowfall } from "./Snowfall";
import { WindowManager } from "./WindowManager";
import { TopBar } from "./TopBar";
import { Dock } from "./Dock";
import { Spotlight } from "./Spotlight";
import { ContextMenu } from "./ContextMenu";
import { NotificationCenter } from "./NotificationCenter";
import { ControlCenter } from "./ControlCenter";
import { Calendar } from "./Calendar";
import { MissionControl } from "./MissionControl";
import { AppSwitcher } from "./AppSwitcher";
import { Screensaver } from "./Screensaver";
import { ShortcutsPanel } from "./ShortcutsPanel";
import { GuidedTour } from "./GuidedTour";
import { TourBanner } from "./TourBanner";
import { AmbienceSync } from "./AmbienceSync";

/** Everything behind the login screen, kept apart so the login screen can load without it. */
export default function DesktopShell() {
  return (
    <>
      <Snowfall />
      <Desktop />
      {/* Window layer sits below dock/top-bar; empty areas pass clicks through */}
      <div className="pointer-events-none absolute inset-0 z-20 [isolation:isolate]">
        <WindowManager />
      </div>
      <TopBar />
      <Dock />
      <Spotlight />
      <ContextMenu />
      <NotificationCenter />
      <ControlCenter />
      <Calendar />
      <MissionControl />
      <AppSwitcher />
      <Screensaver />
      <ShortcutsPanel />
      <GuidedTour />
      <TourBanner />
      <AmbienceSync />
      <ToastViewport />
    </>
  );
}
