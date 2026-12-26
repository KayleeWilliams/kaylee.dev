import { getEntry } from "astro:content";
import { fetchNpmDownloads } from "./get-npm-downloads";
import { fetchStars } from "./get-stars";
import { formatDownloads } from "./utils/format-downloads";

// Every web adapter installs @inth/sdk, so its count alone avoids counting one
// install twice.
const INTH_PACKAGE = "@inth/sdk";

// Counts are floors, so they always end in "+".
const floor = (downloads?: number) =>
  downloads ? `${formatDownloads(downloads)}+` : undefined;

export async function getProjectStats() {
  const project = await getEntry("projects", "c15t");
  if (!project) {
    throw new Error("Missing c15t project");
  }
  const { github } = project.data;
  const [stars, c15t, inth] = await Promise.all([
    fetchStars(github),
    fetchNpmDownloads("c15t"),
    fetchNpmDownloads(INTH_PACKAGE),
  ]);

  return {
    c15t: {
      github,
      stars: stars ? `${stars.toLocaleString("en-GB")}+` : undefined,
      downloads: floor(c15t),
    },
    inthSdk: {
      npm: `https://www.npmjs.com/package/${INTH_PACKAGE}`,
      downloads: floor(inth),
    },
  };
}
