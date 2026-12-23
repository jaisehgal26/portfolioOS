import { notFound } from "next/navigation";
import { BulletList } from "@/components/pages/BulletList";
import { PageSection } from "@/components/pages/PageSection";
import { ReadablePage } from "@/components/pages/ReadablePage";
import { projects } from "@/data/projects";
import { pageMetadata } from "@/lib/page-metadata";

interface WorkPageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

async function getProject(params: WorkPageProps["params"]) {
  const { id } = await params;
  return projects.find((project) => project.id === id) ?? notFound();
}

export async function generateMetadata({ params }: WorkPageProps) {
  const project = await getProject(params);
  return pageMetadata({ title: project.title, description: project.summary, path: `/work/${project.id}` });
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { title, category, summary, stack, caseStudy } = await getProject(params);
  return (
    <ReadablePage title={title} label={category} intro={summary}>
      <PageSection title="Overview">
        <p>{caseStudy.overview}</p>
      </PageSection>
      <PageSection title="The problem">
        <p>{caseStudy.problem}</p>
      </PageSection>
      <PageSection title="What I did">
        <BulletList items={caseStudy.role} />
      </PageSection>
      <PageSection title="Challenges">
        <BulletList items={caseStudy.challenges} />
      </PageSection>
      <PageSection title="How it fits together">
        <BulletList items={caseStudy.architecture} />
      </PageSection>
      <PageSection title="What improved">
        <BulletList items={caseStudy.improved} />
      </PageSection>
      <PageSection title="Built with">
        <p>{stack.join(", ")}</p>
      </PageSection>
    </ReadablePage>
  );
}
