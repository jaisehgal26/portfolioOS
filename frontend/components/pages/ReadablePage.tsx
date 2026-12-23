import Link from "next/link";
import { links, site } from "@/data/profile";

interface ReadablePageProps {
  title: string;
  intro: string;
  /** Small line above the title, such as a category. */
  label?: string;
  children: React.ReactNode;
}

/** Plain, server-rendered page: the desktop needs a login, which search engines never get past. */
export function ReadablePage({ title, intro, label, children }: ReadablePageProps) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <nav aria-label="Main" className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium">
        <Link href="/about" className="text-ink hover:underline">
          {site.name}
        </Link>
        <Link href="/" className="rounded-full bg-ink px-4 py-2 text-bg">
          Open JaiOS
        </Link>
      </nav>
      <main className="mt-12">
        {label && <p className="type-label">{label}</p>}
        <h1 className="mt-2 type-title">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>
        {children}
      </main>
      <footer className="mt-16 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-6 text-sm text-muted">
        <a href={`mailto:${links.email}`} className="hover:text-ink">Email</a>
        <a href={links.linkedin} className="hover:text-ink">LinkedIn</a>
        <a href={links.github} className="hover:text-ink">GitHub</a>
        <a href={links.resume} className="hover:text-ink">Resume (PDF)</a>
      </footer>
    </div>
  );
}
