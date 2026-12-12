/** First day on the job — experience is measured from here. */
export const EXPERIENCE_START = new Date(2021, 8, 1); // 1 Sep 2021, Wipro start (month is 0-indexed)

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}

/**
 * Experience in words (e.g. "5 years and 3 months"), counted from EXPERIENCE_START.
 * Same wording as the resume — "5.3 years" read as a decimal and looked like a mismatch.
 * Recomputed on every call so it stays current without manual edits.
 */
export function experienceLabel(now: Date = new Date()): string {
  let months =
    (now.getFullYear() - EXPERIENCE_START.getFullYear()) * 12 +
    (now.getMonth() - EXPERIENCE_START.getMonth());
  if (now.getDate() < EXPERIENCE_START.getDate()) months -= 1;
  if (months < 0) months = 0;
  const years = plural(Math.floor(months / 12), "year");
  const rest = months % 12;
  return rest === 0 ? years : `${years} and ${plural(rest, "month")}`;
}

const EXP = experienceLabel();

export const profile = {
  name: "Jai Sehgal",
  role: "Frontend Engineer",
  location: "India",
  experience: EXP,

  supporting: `I'm a Frontend Engineer with ${EXP} of experience building production web apps in Next.js, React and TypeScript — specialising in real-time interfaces (SSE, WebSockets) and streaming LLM chat UIs.`,

  aboutIntro:
    "I'm a frontend engineer who builds real-time and streaming interfaces — streaming AI responses, live payment status and collaborative editing, where the UI has to stay fast and correct while the data keeps changing. I write typed, reusable components, pay attention to Core Web Vitals and accessibility, and like owning a feature from design handoff to release.",

  highlights: [
    `${EXP} shipping production web apps in Next.js, React & TypeScript`,
    "Streaming LLM chat UIs — live tool calls, first token under 400 ms",
    "Real-time interfaces — SSE & WebSockets, 10K+ transactions/day",
    "Next.js careers platform — Lighthouse 95+, LCP 1.8 s, +30% organic traffic",
    "Reusable component systems — shared across chatbot, voice-bot & enterprise apps",
    "Performance & accessibility — Core Web Vitals, code splitting, WCAG",
  ],

  /** Headline numbers from the resume — keep them identical to the PDF. */
  impact: [
    { value: "< 400 ms", label: "first token in a streaming AI chat UI" },
    { value: "10K+", label: "transactions/day on a real-time payments UI" },
    { value: "95+", label: "Lighthouse on a Next.js careers platform" },
    { value: "+30%", label: "organic traffic from SSR on 200+ SEO pages" },
  ],

  coreStack: [
    "Next.js",
    "React",
    "TypeScript",
    "JavaScript (ES6+)",
    "Redux Toolkit",
    "TanStack Query",
    "Zustand",
    "Tailwind CSS",
    "Material UI",
    "Vercel AI SDK",
    "SSE",
    "WebSockets",
    "Jest",
    "Playwright",
  ],

  quote:
    "The interface is where every promise a product makes becomes visible. My job is to keep it fast, accessible and honest — even when the stream stalls, the network flakes, or the data changes under the user's cursor.",
  quoteLabel: "On building interfaces that hold up",

  summary: `Frontend Engineer with ${EXP} of experience building production web apps in Next.js, React and TypeScript. Specialises in real-time interfaces (SSE, WebSockets) and streaming LLM chat UIs, with a focus on performance, accessibility and reusable component systems.`,

  education: {
    school: "Amity University",
    degree: "B.Tech, Computer Science & Engineering",
    location: "Gurugram, India",
    period: "2017 — 2021",
  },
} as const;

export const links = {
  email: "sehgaljai81@gmail.com",
  phone: "+91 9416102571",
  phoneHref: "tel:+919416102571",
  linkedin: "https://www.linkedin.com/in/jaisehgal26",
  linkedinLabel: "linkedin.com/in/jaisehgal26",
  github: "https://github.com/jaisehgal26",
  githubLabel: "github.com/jaisehgal26",
  portfolio: "https://jaisehgal.com",
  portfolioLabel: "jaisehgal.com",
  resume: "/Jai_Sehgal_Resume.pdf",
  coverLetter: "/Jai_Sehgal_CoverLetter.pdf",
  oldPortfolio: "https://oldportfolio.jaisehgal.com",
} as const;

export const site = {
  name: "Jai Sehgal",
  title: "Jai Sehgal — Frontend Engineer",
  description:
    "Frontend Engineer building real-time and streaming interfaces in Next.js, React and TypeScript — SSE, WebSockets and streaming LLM chat UIs.",
  tagline: "Frontend engineering, packaged as an operating system.",
  url: "https://jaisehgal.com",
} as const;

/** Single source of truth for search / social snippets (layout, JSON-LD, OG image). */
export const seo = {
  title: `${site.name} — Frontend Engineer`,
  titleWithPortfolio: `${site.name} — Frontend Engineer Portfolio`,
  description: `Jai Sehgal is a Frontend Engineer with ${EXP} of experience building production web apps in Next.js, React and TypeScript — real-time interfaces, streaming LLM chat UIs, performance and accessibility. Explore use cases and projects in an interactive OS-style portfolio (JaiOS).`,
  ogSubtitle: "Frontend Engineer — Next.js, React, TypeScript, real-time interfaces, and streaming AI UIs.",
  keywords: [
    "Jai Sehgal",
    "Jai Sehgal portfolio",
    "Frontend Engineer",
    "Frontend developer",
    "React developer",
    "Next.js developer",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "real-time UI",
    "WebSockets",
    "SSE",
    "streaming LLM UI",
    "Vercel AI SDK",
    "Core Web Vitals",
    "accessibility",
    "JaiOS",
    "portfolio",
    "India",
  ],
} as const;
