import type { MetadataRoute } from "next";
import { notes } from "@/data/notes";
import { site } from "@/data/profile";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/about",
    ...projects.map(({ id }) => `/work/${id}`),
    ...notes.map(({ id }) => `/notes/${id}`),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
