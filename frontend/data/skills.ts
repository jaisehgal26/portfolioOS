import type { Accent } from "./projects";

export interface SkillGroup {
  id: string;
  title: string;
  /** Lucide icon key, mapped inside SkillGroupCard. */
  icon: string;
  description: string;
  /** "Used in …" line connecting the skills to real work. */
  usedIn: string;
  skills: string[];
  accent: Accent;
}

/** Skill pillars, frontend first — backend and hosting come from my own full-stack projects. */
export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "Frontend Stack",
    icon: "code",
    description: "The client-side foundation for every product I ship.",
    usedIn: "QuickPad, FormForge, job portals, payment modules, and clinical dashboards.",
    skills: ["React.js", "Next.js", "TypeScript", "JavaScript", "HTML5", "CSS3"],
    accent: "accent",
  },
  {
    id: "ui",
    title: "UI Engineering",
    icon: "palette",
    description: "Design systems, editors and interaction-heavy interfaces.",
    usedIn: "Storybook component libraries at work, the FormForge builder, QuickPad editor, and admin tools.",
    skills: ["Tailwind CSS", "shadcn/ui", "MUI", "Storybook", "CodeMirror", "Styled Components", "@dnd-kit"],
    accent: "violet",
  },
  {
    id: "realtime",
    title: "Real-Time Systems",
    icon: "radio",
    description: "Live sync, streaming and event-driven product behaviour.",
    usedIn: "QuickPad (Yjs + WebSockets), payments, chat, dashboards, and streaming AI.",
    skills: ["WebSockets", "SSE", "Yjs", "Redis pub/sub", "Optimistic UI", "Reconnect states"],
    accent: "mint",
  },
  {
    id: "ai",
    title: "AI & Analytics",
    icon: "sparkles",
    description: "AI product surfaces, actionable analytics, and MCP-powered development for fast shipping.",
    usedIn: "Agentic chat UI, FormForge analytics, and faster shipping with Cursor MCPs and AI tooling.",
    skills: [
      "Vercel AI SDK",
      "ChatGPT API",
      "Streaming UI",
      "Cursor MCPs",
      "MCP integrations",
      "Recharts",
      "AI-assisted dev",
    ],
    accent: "violet",
  },
  {
    id: "data",
    title: "Databases & State",
    icon: "database",
    description: "Persistent storage, caching and predictable client state.",
    usedIn: "Postgres schemas in FormForge, Redis in QuickPad, Redux/Zustand across client work.",
    skills: ["PostgreSQL", "Redis", "Neon", "Upstash", "Redux", "Zustand"],
    accent: "amber",
  },
  {
    id: "testing",
    title: "Testing & Quality",
    icon: "flask",
    description: "Automated confidence across the stack before production.",
    usedIn: "Jest, React Testing Library and Enzyme at work; Vitest, pytest and Playwright on QuickPad and FormForge.",
    skills: ["Jest", "React Testing Library", "Enzyme", "Vitest", "Playwright", "pytest"],
    accent: "mint",
  },
  {
    id: "security",
    title: "Auth & Security",
    icon: "shield",
    description: "Sessions, access control and safe public endpoints.",
    usedIn: "QuickPad password notes, FormForge JWT auth, RBAC on healthcare and admin tools.",
    skills: ["JWT auth", "Argon2", "Rate limiting", "RBAC", "HttpOnly cookies", "Session unlock"],
    accent: "blue",
  },
  {
    id: "backend",
    title: "Backend Stack",
    icon: "server",
    description: "Server-side APIs, business logic and Python services.",
    usedIn: "QuickPad and FormForge — FastAPI services deployed on Vercel alongside Next.js.",
    skills: ["FastAPI", "Python", "REST APIs", "GraphQL", "Alembic", "Serverless functions"],
    accent: "blue",
  },
  {
    id: "devops",
    title: "Cloud & DevOps",
    icon: "rocket",
    description: "Builds, CI, monitoring and hosting — the full delivery pipeline.",
    usedIn: "GitHub Actions CI, Webpack builds and Sentry monitoring at work; Vercel, Render and Railway deploys on my projects.",
    skills: ["Git", "GitHub Actions", "Webpack", "Sentry", "Vercel", "Render", "Railway"],
    accent: "accent",
  },
];
