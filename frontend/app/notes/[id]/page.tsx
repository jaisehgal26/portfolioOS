import { notFound } from "next/navigation";
import { JsonLd } from "@/components/pages/JsonLd";
import { ReadablePage } from "@/components/pages/ReadablePage";
import { notes } from "@/data/notes";
import { site } from "@/data/profile";
import { pageMetadata } from "@/lib/page-metadata";

interface NotePageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return notes.map(({ id }) => ({ id }));
}

async function getNote(params: NotePageProps["params"]) {
  const { id } = await params;
  return notes.find((note) => note.id === id) ?? notFound();
}

export async function generateMetadata({ params }: NotePageProps) {
  const note = await getNote(params);
  return pageMetadata({ title: note.title, description: note.preview, path: `/notes/${note.id}` });
}

export default async function NotePage({ params }: NotePageProps) {
  const note = await getNote(params);
  return (
    <ReadablePage title={note.title} label="Engineering notes" intro={note.preview}>
      <JsonLd
        data={{
          "@type": "BlogPosting",
          headline: note.title,
          description: note.preview,
          url: `${site.url}/notes/${note.id}`,
          author: { "@type": "Person", name: site.name, url: site.url },
        }}
      />
      <div className="mt-8 space-y-5 leading-relaxed text-ink/90">
        {note.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </ReadablePage>
  );
}
