import Link from "next/link";
import { BulletList } from "@/components/pages/BulletList";
import { JsonLd } from "@/components/pages/JsonLd";
import { PageSection } from "@/components/pages/PageSection";
import { ReadablePage } from "@/components/pages/ReadablePage";
import { experience } from "@/data/experience";
import { notes } from "@/data/notes";
import { profile, site } from "@/data/profile";
import { portfolioProjects } from "@/data/project-portfolio";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata({
  title: "Experience, Projects and Skills",
  description:
    "Jai Sehgal's work as a Frontend Engineer: experience at R Systems, Gigmo and Wipro, Next.js and React projects with live demos, case studies and skills.",
  path: "/about",
});

const linkClass = "font-medium text-ink underline underline-offset-4 hover:text-accent-ink";

export default function AboutPage() {
  return (
    <ReadablePage title={site.title} intro={profile.supporting}>
      <JsonLd
        data={{ "@type": "ProfilePage", url: `${site.url}/about`, mainEntity: { "@id": `${site.url}/#person` } }}
      />
      <PageSection title="About">
        <p>{profile.aboutIntro}</p>
        <BulletList items={[...profile.highlights]} />
      </PageSection>
      <PageSection title="Experience">
        {experience.map((job) => (
          <article key={job.id} className="space-y-2 pb-4">
            <h3 className="font-semibold text-ink">
              {job.role}, {job.company}
            </h3>
            <p className="text-sm text-muted">
              {job.period} · {job.location}
            </p>
            <p>{job.summary}</p>
            <BulletList items={job.contributions} />
          </article>
        ))}
      </PageSection>
      <PageSection title="Projects">
        {portfolioProjects.map((project) => (
          <article key={project.id} className="space-y-2 pb-4">
            <h3 className="font-semibold text-ink">{project.title}</h3>
            <p>{project.overview}</p>
            <p className="text-sm text-muted">{project.stack.join(", ")}</p>
            <p className="flex gap-4">
              {project.liveUrl && <a href={project.liveUrl} className={linkClass}>{project.title} live</a>}
              {project.githubUrl && <a href={project.githubUrl} className={linkClass}>{project.title} code</a>}
            </p>
          </article>
        ))}
      </PageSection>
      <PageSection title="Case studies">
        {projects.map((project) => (
          <article key={project.id}>
            <h3>
              <Link href={`/work/${project.id}`} className={linkClass}>{project.title}</Link>
            </h3>
            <p>{project.summary}</p>
          </article>
        ))}
      </PageSection>
      <PageSection title="Skills">
        {skillGroups.map((group) => (
          <div key={group.id}>
            <h3 className="font-semibold text-ink">{group.title}</h3>
            <p>{group.skills.join(", ")}</p>
          </div>
        ))}
      </PageSection>
      <PageSection title="Engineering notes">
        {notes.map((note) => (
          <article key={note.id}>
            <h3>
              <Link href={`/notes/${note.id}`} className={linkClass}>{note.title}</Link>
            </h3>
            <p>{note.preview}</p>
          </article>
        ))}
      </PageSection>
      <PageSection title="Education">
        <p>
          {profile.education.degree}, {profile.education.school}, {profile.education.period}
        </p>
      </PageSection>
    </ReadablePage>
  );
}
