import { getEntry } from "astro:content";

export async function getSiteContent(slug: "about" | "hero" | "profile") {
  const entry = await getEntry("site", slug);
  if (!entry?.body) {
    throw new Error(`Missing site copy in content/site/${slug}.md`);
  }
  return { title: entry.data.title, content: entry.body.trim() };
}
