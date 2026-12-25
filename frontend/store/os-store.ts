"use client";

import { create } from "zustand";
import { ACHIEVEMENTS_BY_ID, type AchievementId } from "@/data/achievements";
import { APPS, type AppId } from "@/data/apps";
import { initialNotifications, type OSNotification } from "@/data/notifications";
import {
  isStandaloneDisplay,
  loadUnlockedAchievements,
  recordAppOpen,
  saveUnlockedAchievements,
} from "@/lib/achievements";
import { playSound } from "@/lib/sounds";
import { TOUR_STEPS } from "@/data/tour-steps";
import { DEFAULT_AMBIENCE_VOLUME, type AmbienceTrackId } from "@/data/ambience";

export type { AppId, OSNotification };
export type Theme = "light" | "dark";

export interface WindowRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface OSWindow extends WindowRect {
  id: AppId;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
}

export interface Toast {
  id: string;
  message: string;
}

interface ContextMenuState {
  open: boolean;
  x: number;
  y: number;
}

const STORAGE_KEY = "jaios-prefs";
const AMBIENCE_KEY = "jaios-ambience";
const SESSION_KEY = "jaios-session";
const CLASSIFIED_KEY = "jaios-classified";
const TOP_BAR = 44;
const APP_IDS = new Set<AppId>(APPS.map((a) => a.id));

interface Persisted {
  theme: Theme;
  wallpaper: string;
  accent: string;
  reducedMotionPref: boolean;
  soundEnabled: boolean;
  brightness: number;
  dnd: boolean;
  /** Clock format: true = 12-hour (AM/PM), false = 24-hour. */
  hour12: boolean;
  mascotVisible: boolean;
  snowEnabled: boolean;
}

interface OSState extends Persisted {
  hasBooted: boolean;
  isLoggedIn: boolean;
  hydrated: boolean;
  /** Fake "system crash" (BSOD) easter egg. */
  crashed: boolean;

  windows: OSWindow[];
  focusedId: AppId | null;
  zCounter: number;

  spotlightOpen: boolean;
  notificationCenterOpen: boolean;
  controlCenterOpen: boolean;
  missionControlOpen: boolean;
  calendarOpen: boolean;
  helpOpen: boolean;
  contextMenu: ContextMenuState;

  notifications: OSNotification[];
  toasts: Toast[];
  /** A URL requested to open inside the in-OS Browser app (consumed by BrowserApp). */
  browserUrl: string | null;
  /** A file requested to open in the Text Viewer (consumed by TextViewerApp). */
  openFileId: string | null;
  /** A section requested in the Finder hub (consumed by FinderApp). */
  finderSection: string | null;

  unlockedAchievements: AchievementId[];

  /** Reveals hidden `.classified` folder in Files and `ls -a`. */
  classifiedUnlocked: boolean;

  tourOpen: boolean;
  tourStep: number;

  ambienceTrack: AmbienceTrackId;
  ambienceVolume: number;

  boot: () => void;
  login: () => void;
  lock: () => void;
  restart: () => void;
  crash: () => void;
  reboot: () => void;

  openApp: (appId: AppId) => void;
  openUrlInBrowser: (url: string) => void;
  clearBrowserUrl: () => void;
  openFile: (id: string) => void;
  clearOpenFile: () => void;
  openFinderAt: (section: string) => void;
  setFinderSection: (section: string) => void;
  closeWindow: (id: AppId) => void;
  minimizeWindow: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  focusWindow: (id: AppId) => void;
  setWindowRect: (id: AppId, rect: Partial<WindowRect>) => void;

  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setWallpaper: (w: string) => void;
  setAccent: (a: string) => void;
  setReducedMotionPref: (b: boolean) => void;
  setHour12: (b: boolean) => void;

  closeSpotlight: () => void;
  toggleSpotlight: () => void;
  toggleNotificationCenter: () => void;
  closeNotificationCenter: () => void;
  toggleControlCenter: () => void;
  closeControlCenter: () => void;
  toggleMissionControl: () => void;
  closeMissionControl: () => void;
  toggleCalendar: () => void;
  closeCalendar: () => void;
  setSoundEnabled: (on: boolean) => void;
  setBrightness: (v: number) => void;
  toggleDnd: () => void;
  toggleMascot: () => void;
  toggleSnow: () => void;
  setHelpOpen: (open: boolean) => void;
  openContextMenu: (x: number, y: number) => void;
  closeContextMenu: () => void;

  addNotification: (n: Omit<OSNotification, "id"> & { id?: string }) => void;
  markNotificationsRead: () => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  pushToast: (message: string) => void;
  removeToast: (id: string) => void;

  tryUnlock: (id: AchievementId) => boolean;
  unlockClassified: () => void;

  startTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  endTour: (completed?: boolean) => void;

  setAmbienceTrack: (track: AmbienceTrackId) => void;
  setAmbienceVolume: (v: number) => void;

  hydrate: () => void;
}

function persist(state: OSState) {
  if (typeof window === "undefined") return;
  try {
    const data: Persisted = {
      theme: state.theme,
      wallpaper: state.wallpaper,
      accent: state.accent,
      reducedMotionPref: state.reducedMotionPref,
      soundEnabled: state.soundEnabled,
      brightness: state.brightness,
      dnd: state.dnd,
      hour12: state.hour12,
      mascotVisible: state.mascotVisible,
      snowEnabled: state.snowEnabled,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

interface SessionData {
  windows: OSWindow[];
  focusedId: AppId | null;
  zCounter: number;
  finderSection: string | null;
}

function persistSession(state: OSState) {
  if (typeof window === "undefined") return;
  try {
    const data: SessionData = {
      windows: state.windows,
      focusedId: state.focusedId,
      zCounter: state.zCounter,
      finderSection: state.finderSection,
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

function persistAmbience(track: AmbienceTrackId, volume: number) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AMBIENCE_KEY, JSON.stringify({ track, volume }));
  } catch {
    /* ignore */
  }
}

/** Default window placement, centered with a gentle cascade. */
function defaultRect(appId: AppId, openCount: number): WindowRect {
  const meta = APPS.find((a) => a.id === appId);
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const w = Math.min(meta?.defaultSize.w ?? 720, vw - 48);
  const h = Math.min(meta?.defaultSize.h ?? 520, vh - TOP_BAR - 120);
  const cascade = (openCount % 6) * 26;
  const x = Math.max(16, Math.round((vw - w) / 2) + cascade - 70);
  const y = Math.max(TOP_BAR + 16, Math.round((vh - TOP_BAR - h) / 2) + TOP_BAR / 2 + cascade - 40);
  return { x, y, w, h };
}

export const useOSStore = create<OSState>((set, get) => ({
  hasBooted: false,
  isLoggedIn: false,
  hydrated: false,
  crashed: false,

  theme: "light",
  wallpaper: "aurora",
  accent: "terracotta",
  reducedMotionPref: false,
  soundEnabled: true,
  brightness: 1,
  dnd: false,
  hour12: true,
  mascotVisible: true,
  snowEnabled: true,

  windows: [],
  focusedId: null,
  zCounter: 10,

  spotlightOpen: false,
  notificationCenterOpen: false,
  controlCenterOpen: false,
  missionControlOpen: false,
  calendarOpen: false,
  helpOpen: false,
  contextMenu: { open: false, x: 0, y: 0 },

  notifications: initialNotifications,
  toasts: [],
  browserUrl: null,
  openFileId: null,
  finderSection: null,
  unlockedAchievements: [],
  classifiedUnlocked: false,
  tourOpen: false,
  tourStep: 0,

  ambienceTrack: "off",
  ambienceVolume: DEFAULT_AMBIENCE_VOLUME,

  boot: () => set({ hasBooted: true }),

  login: () => {
    set({ isLoggedIn: true });
    if (get().soundEnabled) playSound("boot");
    get().tryUnlock("first-boot");
  },

  lock: () =>
    set({ isLoggedIn: false, spotlightOpen: false, missionControlOpen: false, controlCenterOpen: false }),

  restart: () => {
    set({
      hasBooted: false,
      isLoggedIn: false,
      windows: [],
      focusedId: null,
      spotlightOpen: false,
      notificationCenterOpen: false,
    });
    persistSession(get());
  },

  crash: () => {
    set({ crashed: true });
    get().tryUnlock("kernel-panic");
    if (get().soundEnabled) playSound("error");
  },
  reboot: () => {
    set({ crashed: false });
    get().restart();
  },

  openApp: (appId) => {
    if (get().soundEnabled) playSound("open");
    set((s) => {
      const z = s.zCounter + 1;
      const existing = s.windows.find((w) => w.id === appId);
      if (existing) {
        return {
          windows: s.windows.map((w) =>
            w.id === appId ? { ...w, minimized: false, zIndex: z } : w,
          ),
          focusedId: appId,
          zCounter: z,
          spotlightOpen: false,
        };
      }
      const rect = defaultRect(appId, s.windows.length);
      const win: OSWindow = { id: appId, zIndex: z, minimized: false, maximized: false, ...rect };
      return {
        windows: [...s.windows, win],
        focusedId: appId,
        zCounter: z,
        spotlightOpen: false,
      };
    });
    persistSession(get());

    const uniqueApps = recordAppOpen(appId);
    if (appId === "secret") get().tryUnlock("secret-finder");
    if (appId === "changelog") get().tryUnlock("changelog-reader");
    if (uniqueApps >= 6) get().tryUnlock("explorer");
    if (typeof navigator !== "undefined" && !navigator.onLine) get().tryUnlock("offline-operator");
  },

  openUrlInBrowser: (url) => {
    set({ browserUrl: url });
    get().openApp("browser");
  },
  clearBrowserUrl: () => set({ browserUrl: null }),

  openFile: (id) => {
    set({ openFileId: id });
    get().openApp("text-viewer");
  },
  clearOpenFile: () => set({ openFileId: null }),
  openFinderAt: (section) => {
    set({ finderSection: section });
    get().openApp("finder");
  },
  setFinderSection: (section) => {
    set({ finderSection: section });
    persistSession(get());
  },

  closeWindow: (id) => {
    if (get().soundEnabled) playSound("close");
    set((s) => {
      const windows = s.windows.filter((w) => w.id !== id);
      const focusedId =
        s.focusedId === id
          ? windows.filter((w) => !w.minimized).sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
          : s.focusedId;
      return { windows, focusedId };
    });
    persistSession(get());
  },

  minimizeWindow: (id) => {
    if (get().soundEnabled) playSound("minimize");
    set((s) => {
      const windows = s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w));
      const focusedId =
        s.focusedId === id
          ? windows.filter((w) => !w.minimized).sort((a, b) => b.zIndex - a.zIndex)[0]?.id ?? null
          : s.focusedId;
      return { windows, focusedId };
    });
    persistSession(get());
  },

  toggleMaximize: (id) => {
    set((s) => {
      const z = s.zCounter + 1;
      return {
        windows: s.windows.map((w) =>
          w.id === id ? { ...w, maximized: !w.maximized, minimized: false, zIndex: z } : w,
        ),
        focusedId: id,
        zCounter: z,
      };
    });
    persistSession(get());
  },

  focusWindow: (id) => {
    set((s) => {
      if (s.focusedId === id && !s.windows.find((w) => w.id === id)?.minimized) return {};
      const z = s.zCounter + 1;
      return {
        windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: z } : w)),
        focusedId: id,
        zCounter: z,
      };
    });
    persistSession(get());
  },

  setWindowRect: (id, rect) => {
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, ...rect } : w)),
    }));
    persistSession(get());
  },

  setTheme: (theme) => {
    set({ theme });
    persist(get());
    if (theme === "dark") get().tryUnlock("night-owl");
  },
  toggleTheme: () => {
    set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" }));
    persist(get());
    if (get().soundEnabled) playSound("toggle");
    if (get().theme === "dark") get().tryUnlock("night-owl");
  },
  setWallpaper: (wallpaper) => {
    set({ wallpaper });
    persist(get());
    get().tryUnlock("wallpaper-artist");
    if (get().soundEnabled) playSound("toggle");
  },
  setAccent: (accent) => {
    set({ accent });
    persist(get());
    if (get().soundEnabled) playSound("toggle");
  },
  setReducedMotionPref: (reducedMotionPref) => {
    set({ reducedMotionPref });
    persist(get());
  },
  setHour12: (hour12) => {
    set({ hour12 });
    persist(get());
    if (get().soundEnabled) playSound("toggle");
  },

  closeSpotlight: () => set({ spotlightOpen: false }),
  toggleSpotlight: () => {
    const opening = !get().spotlightOpen;
    set({ spotlightOpen: opening });
    if (opening) get().tryUnlock("spotlight-user");
  },
  toggleNotificationCenter: () =>
    set((s) => ({ notificationCenterOpen: !s.notificationCenterOpen })),
  closeNotificationCenter: () => set({ notificationCenterOpen: false }),
  toggleControlCenter: () => set((s) => ({ controlCenterOpen: !s.controlCenterOpen })),
  closeControlCenter: () => set({ controlCenterOpen: false }),
  toggleMissionControl: () => set((s) => ({ missionControlOpen: !s.missionControlOpen })),
  closeMissionControl: () => set({ missionControlOpen: false }),
  toggleCalendar: () => set((s) => ({ calendarOpen: !s.calendarOpen })),
  closeCalendar: () => set({ calendarOpen: false }),
  setSoundEnabled: (on) => {
    set({ soundEnabled: on });
    persist(get());
    if (on) playSound("toggle");
  },
  setBrightness: (v) => {
    set({ brightness: v });
    persist(get());
  },
  toggleDnd: () => {
    set((s) => ({ dnd: !s.dnd }));
    persist(get());
  },
  toggleMascot: () => {
    set((s) => ({ mascotVisible: !s.mascotVisible }));
    persist(get());
  },
  toggleSnow: () => {
    set((s) => ({ snowEnabled: !s.snowEnabled }));
    persist(get());
  },
  setHelpOpen: (open) => set({ helpOpen: open }),
  openContextMenu: (x, y) => set({ contextMenu: { open: true, x, y } }),
  closeContextMenu: () => set((s) => ({ contextMenu: { ...s.contextMenu, open: false } })),

  addNotification: (n) => {
    const st = get();
    if (st.soundEnabled && !st.dnd) playSound("notify");
    set((s) => ({
      notifications: [
        { id: n.id ?? `n-${s.zCounter}-${s.notifications.length}`, read: false, time: "now", ...n },
        ...s.notifications,
      ],
    }));
  },
  markNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  removeNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
  clearNotifications: () => set({ notifications: [] }),

  pushToast: (message) => {
    const st = get();
    if (st.soundEnabled && !st.dnd) playSound("notify");
    set((s) => {
      const id = `t-${Date.now()}-${s.toasts.length}`;
      return { toasts: [...s.toasts, { id, message }] };
    });
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  tryUnlock: (id) => {
    const st = get();
    if (st.unlockedAchievements.includes(id)) return false;
    const ach = ACHIEVEMENTS_BY_ID[id];
    if (!ach) return false;
    const next = [...st.unlockedAchievements, id];
    set({ unlockedAchievements: next });
    saveUnlockedAchievements(next);
    st.pushToast(`${ach.icon} Achievement: ${ach.title}`);
    return true;
  },

  unlockClassified: () => {
    if (get().classifiedUnlocked) return;
    set({ classifiedUnlocked: true });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(CLASSIFIED_KEY, "1");
      } catch {
        /* ignore */
      }
    }
    get().tryUnlock("classified-access");
  },

  startTour: () => {
    set({
      tourOpen: true,
      tourStep: 0,
      spotlightOpen: false,
      notificationCenterOpen: false,
      controlCenterOpen: false,
      missionControlOpen: false,
      calendarOpen: false,
      helpOpen: false,
    });
  },

  nextTourStep: () => {
    const next = get().tourStep + 1;
    if (next >= TOUR_STEPS.length) {
      get().endTour(true);
      return;
    }
    set({ tourStep: next });
  },

  prevTourStep: () => {
    set((s) => ({ tourStep: Math.max(0, s.tourStep - 1) }));
  },

  endTour: (completed = false) => {
    set({ tourOpen: false, tourStep: 0 });
    if (completed) get().tryUnlock("tour-complete");
  },

  setAmbienceTrack: (track) => {
    set({ ambienceTrack: track });
    persistAmbience(track, get().ambienceVolume);
  },
  setAmbienceVolume: (v) => {
    const volume = Math.min(1, Math.max(0, v));
    set({ ambienceVolume: volume });
    persistAmbience(get().ambienceTrack, volume);
  },

  hydrate: () => {
    if (typeof window === "undefined" || get().hydrated) return;
    const patch: Partial<OSState> = { hydrated: true };

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Partial<Persisted>;
        patch.theme = p.theme === "dark" ? "dark" : "light";
        patch.wallpaper = typeof p.wallpaper === "string" ? p.wallpaper : "aurora";
        patch.accent = typeof p.accent === "string" ? p.accent : "terracotta";
        patch.reducedMotionPref = Boolean(p.reducedMotionPref);
        patch.soundEnabled = p.soundEnabled !== false;
        patch.brightness = typeof p.brightness === "number" ? Math.min(1, Math.max(0.4, p.brightness)) : 1;
        patch.dnd = Boolean(p.dnd);
        patch.hour12 = p.hour12 !== false;
        patch.mascotVisible = p.mascotVisible !== false;
        patch.snowEnabled = p.snowEnabled !== false;
      }
    } catch {
      /* ignore malformed prefs */
    }

    try {
      const rawAmb = window.localStorage.getItem(AMBIENCE_KEY);
      if (rawAmb) {
        const a = JSON.parse(rawAmb) as { track?: string; volume?: number };
        const validTracks: AmbienceTrackId[] = [
          "off",
          "rain",
          "stream",
          "night",
          "fire",
          "babble",
          "steam",
          "airplane",
          "boat",
          "bus",
          "train",
        ];
        if (a.track && validTracks.includes(a.track as AmbienceTrackId)) {
          patch.ambienceTrack = a.track as AmbienceTrackId;
        }
        if (typeof a.volume === "number") {
          patch.ambienceVolume = Math.min(1, Math.max(0, a.volume));
        }
      }
    } catch {
      /* ignore malformed ambience */
    }

    try {
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const s = JSON.parse(rawSession) as Partial<SessionData>;
        if (Array.isArray(s.windows)) {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const wins = s.windows
            .filter((w): w is OSWindow => !!w && APP_IDS.has(w.id as AppId))
            .map((w) => ({
              ...w,
              x: Math.min(Math.max(-w.w + 120, w.x), vw - 120),
              y: Math.min(Math.max(TOP_BAR, w.y), vh - 80),
            }));
          patch.windows = wins;
          patch.zCounter = wins.reduce((m, w) => Math.max(m, w.zIndex), 10);
          patch.focusedId = wins.some((w) => w.id === s.focusedId) ? (s.focusedId as AppId) : null;
        }
        if (typeof s.finderSection === "string") patch.finderSection = s.finderSection;
      }
    } catch {
      /* ignore malformed session */
    }

    patch.unlockedAchievements = loadUnlockedAchievements();

    try {
      if (window.localStorage.getItem(CLASSIFIED_KEY) === "1") {
        patch.classifiedUnlocked = true;
      }
    } catch {
      /* ignore */
    }

    set(patch);

    if (isStandaloneDisplay()) get().tryUnlock("installed");
  },
}));
