import { getAllProjects } from "@/lib/get-all-projects";
import { getBlogListing } from "@/lib/get-blog-posts";
import { getC15tStats } from "@/lib/get-c15t-stats";
import { getSiteContent } from "@/lib/get-site-content";
import { personConfig, socialConfig } from "@/lib/site-config";

export async function renderPortfolioMarkdown(): Promise<string> {
  const [hero, profile, projects, stats, posts] = await Promise.all([
    getSiteContent("hero"),
    getSiteContent("profile"),
    getAllProjects(),
    getC15tStats(),
    getBlogListing(),
  ]);

  const snapshotDate = new Date().toISOString().slice(0, 10);
  const github = socialConfig.find(({ icon }) => icon === "github");
  const metrics = [
    stats.stars && `${stats.stars} GitHub stars`,
    stats.downloads && `${stats.downloads} monthly npm downloads`,
  ].filter(Boolean);

  return [
    `# ${personConfig.name}`,
    "",
    profile.content,
    "",
    `## ${hero.title}`,
    "",
    hero.content,
    "",
    "## Open source",
    "",
    ...projects.flatMap(({ title, description, github: source, featured }) =>
      featured
        ? [
            `### ${title}`,
            "",
            description,
            "",
            Object.entries({ Source: source, ...featured.links })
              .map(([label, href]) => `[${label}](${href})`)
              .join(" · "),
            "",
          ]
        : []
    ),
    ...(metrics.length
      ? [`c15t on ${snapshotDate} · ${metrics.join(" · ")}`, ""]
      : []),
    ...(posts.length
      ? [
          "## Writing",
          "",
          ...posts
            .slice(0, 3)
            .map(
              ({ title, href }) =>
                `- [${title}](${new URL(href, personConfig.siteUrl)})`
            ),
          "",
        ]
      : []),
    ...(github ? [`[GitHub activity](${github.url})`, ""] : []),
    `[All projects](${personConfig.siteUrl}/projects) · [Writing](${personConfig.siteUrl}/blog) · [Experience](${personConfig.siteUrl}/experience) · [Connect](${personConfig.siteUrl}/connect)`,
  ].join("\n");
}
