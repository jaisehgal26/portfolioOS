import type { Metadata } from "next";
import { site } from "@/data/profile";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
}

/** Title, description, canonical link and share preview for one readable page. */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  // Setting openGraph here replaces the root layout's, so the share image has to be named again.
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title, description, siteName: site.name, locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
