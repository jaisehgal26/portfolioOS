import { DANCE, GREET, IDEA, SCHEMING, type Act } from "@/lib/mascot-acts";
import type { AppId } from "./apps";

export type TourAction =
  | { type: "open-finder"; section: string }
  | { type: "open-app"; appId: AppId }
  | { type: "none" };

export interface TourStep {
  id: string;
  title: string;
  body: string;
  /** `data-tour` attribute value on a DOM element to spotlight. */
  target?: string;
  placement: "center" | "top" | "bottom" | "left" | "right";
  action?: TourAction;
  /** What the mascot does; by default it points at the target. */
  act?: Act;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to JaiOS",
    body: "This is Jai's portfolio packaged as an operating system — explore use cases, projects, résumé, and contact like you would on a real desktop.",
    placement: "center",
    action: { type: "none" },
    act: GREET,
  },
  {
    id: "dock-finder",
    title: "Start in Finder",
    body: "Finder is your hub — about, use cases, experience, skills, résumé, and contact all live here.",
    target: "dock-finder",
    placement: "top",
    action: { type: "none" },
  },
  {
    id: "spotlight",
    title: "Jump anywhere",
    body: "Press ⌘K or Ctrl+K to open Spotlight — search apps, sections, and shortcuts instantly.",
    target: "spotlight",
    placement: "bottom",
    action: { type: "none" },
  },
  {
    id: "finder-experience",
    title: "Experience",
    body: "Frontend roles at R Systems, Gigmo and Wipro — streaming AI chat UIs, real-time payments, and the numbers behind each.",
    target: "finder-experience",
    placement: "right",
    action: { type: "open-finder", section: "experience" },
  },
  {
    id: "finder-work",
    title: "Use cases",
    body: "The Use cases section covers frontend problems — payments, real-time, RBAC, AI surfaces, and what shipped.",
    target: "finder-work",
    placement: "right",
    action: { type: "open-finder", section: "work" },
  },
  {
    id: "case-studies",
    title: "Deep dives",
    body: "Case Studies opens full write-ups — AI streaming UI, payments, healthcare, and more. Recruiters: start here.",
    target: "case-studies",
    placement: "top",
    action: { type: "open-app", appId: "case-studies" },
    act: IDEA,
  },
  {
    id: "finder-contact",
    title: "Get in touch",
    body: "Résumé PDF and contact details are in Finder → Contact. One click to email or download.",
    target: "finder-contact",
    placement: "right",
    action: { type: "open-finder", section: "contact" },
  },
  {
    id: "secret-hint",
    title: "Easter egg",
    body: "Curious types: there's a nearly invisible sparkle in the bottom-left corner. Decode the signal if you dare.",
    target: "secret-sparkle",
    placement: "top",
    action: { type: "none" },
    act: SCHEMING,
  },
  {
    id: "done",
    title: "Want to hire Jai?",
    body: "Thanks for touring JaiOS. Reach out anytime — Jai would love to hear about your team and what you're building.",
    placement: "center",
    action: { type: "none" },
    act: DANCE,
  },
];
