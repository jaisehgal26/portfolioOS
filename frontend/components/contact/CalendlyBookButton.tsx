"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";

const CALENDLY_URL = "https://calendly.com/sehgaljai81/30min";
const CALENDLY_ASSETS = "https://assets.calendly.com/assets/external/widget";

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (options: { url: string }) => void;
    };
  }
}

// Calendly's assets set third-party cookies, so they load only when a visitor
// actually asks to book, never on page load.
function loadCalendly(): Promise<void> {
  if (window.Calendly) return Promise.resolve();

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `${CALENDLY_ASSETS}.css`;
  document.head.appendChild(link);

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${CALENDLY_ASSETS}.js`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Calendly failed to load"));
    document.body.appendChild(script);
  });
}

export function CalendlyBookButton() {
  function openCalendly() {
    loadCalendly()
      .then(() => window.Calendly?.initPopupWidget({ url: CALENDLY_URL }))
      // Blocked by an ad blocker or offline: fall back to the booking page.
      .catch(() => window.open(CALENDLY_URL, "_blank", "noopener,noreferrer"));
  }

  return (
    <Button type="button" variant="secondary" onClick={openCalendly}>
      <Calendar className="h-4 w-4" aria-hidden />
      Schedule time with me
    </Button>
  );
}
