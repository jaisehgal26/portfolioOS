import type { Accent } from "./projects";

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  current?: boolean;
  summary: string;
  contributions: string[];
  tech: string[];
  lesson: string;
  accent: Accent;
}

/** Mirrors the Experience section of public/Jai_Sehgal_Resume.pdf — keep the two in sync. */
export const experience: ExperienceItem[] = [
  {
    id: "rsystems",
    company: "R Systems (formerly Velotio Technologies)",
    role: "Software Engineer",
    location: "Remote",
    period: "May 2025 — Present",
    current: true,
    summary:
      "Frontend for agentic AI products — streaming chat UIs, reusable result components, and a high-performance Next.js careers platform.",
    contributions: [
      "Built the streaming chat UI for an agentic AI assistant (React, Vercel AI SDK, SSE) that renders token-streamed responses, async tool calls and multi-step workflows live; first token in under 400 ms, used by 3 enterprise clients.",
      "Created 25 reusable components for tool output, OpenSearch results, guardrail feedback and evaluation results, shared across 4 chatbot and voice-bot apps, cutting new-feature UI build time by 40%.",
      "Led frontend delivery (team of 4) of a Next.js careers platform with Material UI: SSR on 200+ SEO pages, Lighthouse 95+, LCP 1.8 s, +30% organic traffic.",
      "Collaborated with backend, design and ML teams across IST and US time zones through pull requests, Slack, Jira and written specs.",
    ],
    tech: ["Next.js", "React", "TypeScript", "Vercel AI SDK", "SSE", "Material UI", "SSR", "Core Web Vitals"],
    lesson:
      "Agentic UX needs the interface to narrate what the system is doing — streaming states and visible tool calls turn a slow answer into a trustworthy one.",
    accent: "violet",
  },
  {
    id: "gigmo",
    company: "Gigmo Solutions",
    role: "Software Developer",
    location: "Gurugram, India",
    period: "June 2023 — April 2025",
    summary:
      "Led frontend for real-time product slices — live payment status, WebSocket support chat, permission-aware UI, and LLM-suggested replies.",
    contributions: [
      "Led frontend for a real-time payments module (React, Redux, TypeScript) streaming transaction status over SSE, replacing manual refresh; 35% fewer status-related tickets, 10K transactions/day.",
      "Built a WebSocket support-chat UI used by 80 agents across 1,500 conversations/day; 20% faster average response time.",
      "Designed a permission-aware component layer enforcing RBAC across 6 roles and 30 screens, cutting access-related bugs by 50%.",
      "Integrated an LLM API into support workflows to suggest context-aware replies; 45% agent adoption, 15% faster handling.",
    ],
    tech: ["React", "Redux", "TypeScript", "SSE", "WebSockets", "RBAC", "LLM APIs"],
    lesson:
      "Real-time UX lives or dies on the edges — reconnects, ordering, and honest delivery state in the UI.",
    accent: "accent",
  },
  {
    id: "wipro",
    company: "Wipro Technologies",
    role: "Project Engineer",
    location: "Remote",
    period: "September 2021 — May 2023",
    summary:
      "Built reusable frontend foundations for enterprise React applications — component systems, Redux state, performance, and accessibility.",
    contributions: [
      "Built 30 reusable React components with Redux state, adopted by 3 apps, cutting duplicated UI code by 30%.",
      "Cut page-load time by 15% (4.2 s → 3.6 s on the main dashboard) with lazy loading and code splitting; fixed 25 accessibility issues, Lighthouse accessibility 70 → 92.",
      "Delivered 40 design-specified screens as responsive React UIs (Tailwind CSS, Styled Components) across 3 breakpoints and 4 browsers.",
    ],
    tech: ["React", "Redux", "JavaScript", "Tailwind CSS", "Styled Components", "WCAG"],
    lesson: "Consistency and accessibility compound — small component and performance decisions scale across whole products.",
    accent: "blue",
  },
];
