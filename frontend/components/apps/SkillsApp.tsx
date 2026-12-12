"use client";

import { AppScroll } from "@/components/ui/AppShell";
import { SkillGroupCard } from "@/components/cards/SkillGroupCard";
import { skillGroups } from "@/data/skills";

export function SkillsApp() {
  return (
    <AppScroll>
      <div className="mb-5">
        <h1 className="type-title">Skills</h1>
        <p className="mt-1 text-sm text-muted">
          Frontend first — UI, real-time and AI interfaces from my day job, plus the backend and delivery skills I use on my own full-stack projects.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {skillGroups.map((group) => (
          <SkillGroupCard key={group.id} group={group} />
        ))}
      </div>
    </AppScroll>
  );
}
