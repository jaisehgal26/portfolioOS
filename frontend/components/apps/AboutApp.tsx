"use client";

import { Check, Download, MapPin, Sparkles } from "lucide-react";
import { AppScroll } from "@/components/ui/AppShell";
import { Monogram } from "@/components/os/Monogram";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { downloadResume } from "@/lib/download";

export function AboutApp() {
  const stats = [
    { k: "Experience", v: profile.experience },
    { k: "Current", v: experience.find((e) => e.current)?.company ?? "—" },
    { k: "Location", v: profile.location },
    { k: "Focus", v: "Real-time & streaming UIs" },
  ];

  return (
    <AppScroll>
      {/* Identity panel */}
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-surface-2/50 p-7 text-center sm:flex-row sm:text-left">
        <Monogram size="lg" className="rounded-3xl" />
        <div>
          <h1 className="font-display text-display-xl font-semibold text-balance text-ink">{profile.name}</h1>
          <p className="text-muted">{profile.role}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm text-muted sm:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {profile.location}
            </span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.k} className="rounded-2xl border border-line bg-surface p-3.5 shadow-soft">
            <dt className="type-label">{s.k}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{s.v}</dd>
          </div>
        ))}
      </dl>

      {/* Impact */}
      <h2 className="mt-7 type-section">Impact</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {profile.impact.map((m) => (
          <li key={m.label} className="rounded-2xl border border-line bg-surface p-3.5 shadow-soft">
            <p className="font-display text-xl font-semibold text-accent">{m.value}</p>
            <p className="mt-1 text-xs leading-snug text-muted">{m.label}</p>
          </li>
        ))}
      </ul>

      {/* Intro */}
      <p className="mt-6 type-body">{profile.aboutIntro}</p>

      {/* Highlights */}
      <h2 className="mt-7 type-section">Highlights</h2>
      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {profile.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2.5 text-sm text-ink">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/12 text-accent">
              <Check className="h-3 w-3" />
            </span>
            {h}
          </li>
        ))}
      </ul>

      {/* Core stack */}
      <h2 className="mt-7 type-section">Core stack</h2>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {profile.coreStack.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>

      <figure className="mt-7 border-l-2 border-accent/40 pl-4">
        <blockquote className="text-pretty font-display text-base leading-prose text-muted">
          &ldquo;{profile.quote}&rdquo;
        </blockquote>
        <figcaption className="mt-2 type-caption">
          {profile.quoteLabel} — {profile.name}
        </figcaption>
      </figure>

      <button
        type="button"
        onClick={downloadResume}
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
      >
        <Download className="h-4 w-4" />
        Download Resume
      </button>
    </AppScroll>
  );
}
