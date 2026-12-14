import { getCollection } from "astro:content";
import { fetchStars } from "./get-stars";

export async function getAllProjects({ includeStars = false } = {}) {
  const entries = await getCollection("projects", ({ data }) => data.active);
  const projects = await Promise.all(
    entries.map(async ({ id, body, data }) => ({
      ...data,
      slug: id,
      content: body ?? "",
      stars:
        includeStars && data.showStars
          ? await fetchStars(data.github)
          : undefined,
    }))
  );

  return projects.sort((a, b) => a.order - b.order);
}
