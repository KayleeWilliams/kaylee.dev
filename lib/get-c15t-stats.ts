import { getEntry } from "astro:content";
import { fetchNpmDownloads } from "./get-npm-downloads";
import { fetchStars } from "./get-stars";
import { formatDownloads } from "./utils/format-downloads";

export async function getC15tStats() {
  const project = await getEntry("projects", "c15t");
  if (!project) {
    throw new Error("Missing c15t project");
  }
  const { github } = project.data;
  const [stars, downloads] = await Promise.all([
    fetchStars(github),
    fetchNpmDownloads("c15t"),
  ]);

  return {
    github,
    stars: stars ? `${stars.toLocaleString("en-GB")}+` : undefined,
    downloads: downloads ? `${formatDownloads(downloads)}+` : undefined,
  };
}
