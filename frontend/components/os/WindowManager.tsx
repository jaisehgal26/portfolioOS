"use client";

import { useEffect, useState, type ComponentType } from "react";
import { AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useOSStore, type AppId, type OSWindow } from "@/store/os-store";
import { useIsMobile } from "@/hooks/use-media-query";
import { Window } from "./Window";
import { APP_LOADERS } from "./appRegistry";

/** Apps opened before, so reopening one shows it straight away. */
const loadedApps = new Map<AppId, ComponentType>();

function AppWindow({ win, isMobile }: { win: OSWindow; isMobile: boolean }) {
  // Not React.lazy: it holds its loading state for 300ms even when the app is ready sooner.
  const [App, setApp] = useState<ComponentType | undefined>(() => loadedApps.get(win.id));

  useEffect(() => {
    if (loadedApps.has(win.id)) return;
    void APP_LOADERS[win.id]().then((component) => {
      loadedApps.set(win.id, component);
      setApp(() => component);
    });
  }, [win.id]);

  return (
    <Window win={win} isMobile={isMobile}>
      {App ? (
        <App />
      ) : (
        <div role="status" aria-label="Loading app" className="grid h-full place-items-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted" />
        </div>
      )}
    </Window>
  );
}

export function WindowManager() {
  const windows = useOSStore((s) => s.windows);
  const isMobile = useIsMobile();
  const visible = windows.filter((w) => !w.minimized);

  if (isMobile) {
    const top = [...visible].sort((a, b) => b.zIndex - a.zIndex)[0];
    return <AnimatePresence>{top && <AppWindow key={top.id} win={top} isMobile />}</AnimatePresence>;
  }

  return (
    <AnimatePresence>
      {visible.map((w) => (
        <AppWindow key={w.id} win={w} isMobile={false} />
      ))}
    </AnimatePresence>
  );
}
