import { profile } from "./profile";

interface MascotLine {
  text: string;
  action?: { label: string; target: "projects" | "resume" | "contact" | "tour" };
}

/** Matches the lg breakpoint, where the desktop widgets the mascot stands beside appear. */
export const MASCOT_MEDIA_QUERY = "(min-width: 1024px)";

function getGreeting(date: Date): string {
  if (date.getMonth() === 11) return "Happy holidays! Want a look around?";
  if (date.getMonth() === 0) return "Happy new year! Want a look around?";
  return "Hi, I'm Jai's assistant. Want a look around?";
}

/** The first line is the greeting; each click moves on to the next. */
export const MASCOT_LINES: MascotLine[] = [
  {
    text: getGreeting(new Date()),
    action: { label: "See projects", target: "projects" },
  },
  {
    text: `Jai has ${profile.experience} of experience building production web apps. I mostly stand here.`,
  },
  {
    text: "Short on time? The resume is the quick version.",
    action: { label: "Open resume", target: "resume" },
  },
  { text: "I'm real 3D, by the way. Move your cursor around me. See?" },
  {
    text: "There's a 60-second tour. I'm the guide, so expect a lot of pointing.",
    action: { label: "Start the tour", target: "tour" },
  },
  {
    text: "There's a hidden folder on this desktop. Bottom left. You didn't hear it from me.",
  },
  {
    text: "Want to talk to Jai? The human is better at it than I am.",
    action: { label: "Contact Jai", target: "contact" },
  },
];
