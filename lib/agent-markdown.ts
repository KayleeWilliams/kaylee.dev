import { getAllExperience } from "@/lib/get-all-experience";
import { getAllProjects } from "@/lib/get-all-projects";
import { getBlogListing, getBlogPosts } from "@/lib/get-blog-posts";
import { getSiteContent } from "@/lib/get-site-content";
import { renderPortfolioMarkdown } from "@/lib/render-portfolio-markdown";
import { pageSeo, type SeoKey } from "@/lib/seo";
import { inthUrl, personConfig, socialConfig } from "@/lib/site-config";
import { formatDate } from "@/lib/utils/format-date";

export type PageKey = SeoKey;

const PAGE_PATHS: Record<PageKey, { path: string; mdPath: string }> = {
  home: { path: "/", mdPath: "/index.md" },
  about: { path: "/about", mdPath: "/about.md" },
  projects: { path: "/projects", mdPath: "/projects.md" },
  blog: { path: "/blog", mdPath: "/blog.md" },
  connect: { path: "/connect", mdPath: "/connect.md" },
  share: { path: "/connect/share", mdPath: "/connect/share.md" },
};

const TRAILING_SLASHES_REGEX = /\/+$/;
const normalizeBase = (base: string) =>
  base.replace(TRAILING_SLASHES_REGEX, "");

/** Map an HTML page path to its PageKey, or null if it is not a mirrored page. */
export function pageKeyFromPath(pathname: string): PageKey | null {
  const path = pathname.replace(TRAILING_SLASHES_REGEX, "") || "/";
  const entry = (
    Object.entries(PAGE_PATHS) as [PageKey, { path: string }][]
  ).find(([, meta]) => meta.path === path);
  return entry ? entry[0] : null;
}

function frontmatter(
  title: string,
  description: string,
  canonicalUrl: string,
  dateModified: string
): string {
  return [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `canonical_url: "${canonicalUrl}"`,
    `last_updated: "${dateModified}"`,
    "---",
    "",
  ].join("\n");
}

function sitemapSection(base: string): string {
  return [
    "## Sitemap",
    "",
    `See [the full sitemap](${base}/sitemap.md) for every page and agent resource.`,
  ].join("\n");
}

async function aboutBody(): Promise<string> {
  const [about, experience] = await Promise.all([
    getSiteContent("about"),
    getAllExperience(),
  ]);
  const lines = [
    "# About",
    "",
    about.content,
    "",
    "## Speaking and judging",
    "",
  ];
  for (const item of personConfig.appearances) {
    lines.push(
      `### ${item.title}`,
      "",
      `- [${item.event}](${item.eventUrl}) · ${formatDate(item.date, "D MMMM YYYY")}`,
      ...(item.url ? [`- ${item.url}`] : []),
      ""
    );
  }
  lines.push(
    `${personConfig.speaking} [Get in touch](${personConfig.siteUrl}/connect).`,
    ""
  );

  lines.push("## Experience", "");
  for (const role of experience) {
    lines.push(
      `### ${role.role} · ${role.company}`,
      "",
      `- ${formatDate(role.startDate)} to ${role.endDate ? formatDate(role.endDate) : "Present"}`,
      ...(role.url ? [`- ${role.url}`] : []),
      `- ${role.description}`,
      ""
    );
  }

  return lines.join("\n").trimEnd();
}

async function projectsBody(): Promise<string> {
  const projects = await getAllProjects({ includeStars: true });
  const lines: string[] = ["# Projects", ""];
  for (const project of projects) {
    lines.push(
      `## ${project.title}`,
      "",
      project.content.trim() || project.description,
      "",
      ...(project.slug === "c15t"
        ? [
            "In v3, Next.js reads the consent rules from a local manifest. I tested an edge cache first, but Next.js still had to wait for a network response.",
            "",
            `[How I tested the alternatives](${personConfig.siteUrl}/blog/code-doesnt-have-to-ship.md)`,
            "",
          ]
        : []),
      ...(project.url ? [`- ${project.url}`] : []),
      `- ${project.github}`,
      ...(project.stars
        ? [`- ${project.stars.toLocaleString()} GitHub stars`]
        : []),
      ...(project.tags.length > 0
        ? [`- Tags: ${project.tags.join(", ")}`]
        : []),
      ""
    );
  }
  return lines.join("\n").trimEnd();
}

function connectBody(): string {
  const lines: string[] = [
    "# Connect",
    "",
    `For [speaking invitations](${personConfig.siteUrl}/about#speaking), please include the date, location and who the talk is for.`,
    "",
  ];
  for (const social of socialConfig) {
    lines.push(`- ${social.name}: ${social.url}`);
  }
  lines.push(
    "",
    "## Work",
    "",
    `- Portfolio: ${personConfig.siteUrl}`,
    `- Inth: ${inthUrl}`,
    `- c15t: ${personConfig.primaryProjectUrl}`,
    `- [Show QR code](${personConfig.siteUrl}/connect/share)`
  );
  return lines.join("\n").trimEnd();
}

async function blogBody(base: string): Promise<string> {
  const posts = await getBlogListing();
  const lines = ["# Writing", ""];
  for (const post of posts) {
    lines.push(
      `## [${post.title}](${new URL(post.markdownHref, base).href})`,
      "",
      post.description,
      "",
      `${post.publishedAt.toISOString().slice(0, 10)} · ${post.source ?? "Personal"}`,
      ""
    );
  }
  return lines.join("\n").trimEnd();
}

/** Full Markdown mirror of an HTML page: frontmatter + body + sitemap link. */
export async function renderPageMarkdown(
  key: PageKey,
  baseUrl: string
): Promise<string> {
  const base = normalizeBase(baseUrl);
  const { path } = PAGE_PATHS[key];
  const { title, description } = pageSeo[key];
  const dateModified = new Date().toISOString();
  let body: string;
  if (key === "home") {
    body = (await renderPortfolioMarkdown()).trim();
  } else if (key === "about") {
    body = await aboutBody();
  } else if (key === "projects") {
    body = await projectsBody();
  } else if (key === "blog") {
    body = await blogBody(base);
  } else if (key === "share") {
    body = `# Connect with ${personConfig.name}\n\nThe QR code opens [${personConfig.siteUrl}/connect](${personConfig.siteUrl}/connect).`;
  } else {
    body = connectBody();
  }

  return `${frontmatter(title, description, `${base}${path}`, dateModified)}${body}\n\n${sitemapSection(base)}\n`;
}

/** 200 Markdown soft-404 for agent requests to unknown pages. */
export function renderNotFoundMarkdown(baseUrl: string): string {
  const base = normalizeBase(baseUrl);
  return `${[
    "# Page not found",
    "",
    "That page does not exist. Available pages:",
    "",
    `- [Home](${base}/): [markdown](${base}/index.md)`,
    `- [About](${base}/about): [markdown](${base}/about.md)`,
    `- [Projects](${base}/projects): [markdown](${base}/projects.md)`,
    `- [Writing](${base}/blog): [markdown](${base}/blog.md)`,
    `- [Connect](${base}/connect): [markdown](${base}/connect.md)`,
    "",
    `See [the full sitemap](${base}/sitemap.md).`,
  ].join("\n")}\n`;
}

/** llms.txt — concise index in the llmstxt.org format (links, not full text). */
export function renderLlmsIndex(baseUrl: string): string {
  const base = normalizeBase(baseUrl);
  return `${[
    `# ${personConfig.name}`,
    "",
    `> ${personConfig.description}`,
    "",
    "## Pages",
    "",
    `- [Home](${base}/index.md): Overview, current work, and selected projects`,
    `- [About](${base}/about.md): Experience, past talks and speaking invitations`,
    `- [Projects](${base}/projects.md): Inth SDK, c15t, CookieBench, Ender Chest, Leadtype and Joyful`,
    `- [Writing](${base}/blog.md): Personal essays and Inth engineering posts`,
    `- [Connect](${base}/connect.md): Social and contact links`,
    "",
    "## More",
    "",
    `- [Full profile](${base}/llms-full.txt): Profile, work, speaking, projects, writing and contact links`,
    `- [Sitemap](${base}/sitemap.md)`,
  ].join("\n")}\n`;
}

/** llms-full.txt — the entire profile inlined. */
export async function renderLlmsFull(): Promise<string> {
  const sections = await Promise.all([
    renderPortfolioMarkdown(),
    aboutBody(),
    projectsBody(),
    blogBody(personConfig.siteUrl),
    connectBody(),
  ]);
  return sections.join("\n\n").concat("\n");
}

/** sitemap.md — Markdown sitemap mirroring the site hierarchy. */
export async function renderSitemapMarkdown(baseUrl: string): Promise<string> {
  const base = normalizeBase(baseUrl);
  const dateModified = new Date().toISOString();
  const posts = await getBlogPosts();
  return `${[
    "---",
    `title: "Sitemap: ${personConfig.name}"`,
    `canonical_url: "${base}/sitemap.md"`,
    `last_updated: "${dateModified}"`,
    "---",
    "",
    "# Sitemap",
    "",
    "## Pages",
    "",
    `- [Home](${base}/): [markdown](${base}/index.md)`,
    `- [About](${base}/about): [markdown](${base}/about.md)`,
    `- [Projects](${base}/projects): [markdown](${base}/projects.md)`,
    `- [Writing](${base}/blog): [markdown](${base}/blog.md)`,
    `- [Connect](${base}/connect): [markdown](${base}/connect.md)`,
    `- [Share contact links](${base}/connect/share): [markdown](${base}/connect/share.md)`,
    `- [Records](${base}/records): [markdown](${base}/records.md)`,
    ...posts.map(
      (post) =>
        `- [${post.data.title}](${base}/blog/${post.id}): [markdown](${base}/blog/${post.id}.md)`
    ),
    "",
    "## Agent resources",
    "",
    `- [llms.txt](${base}/llms.txt): index`,
    `- [llms-full.txt](${base}/llms-full.txt): full profile`,
    `- [AGENTS.md](${base}/AGENTS.md)`,
    `- [sitemap.xml](${base}/sitemap.xml)`,
  ].join("\n")}\n`;
}

/** Markdown HTTP response with canonical Link header and Accept-aware caching. */
export function markdownResponse(
  body: string,
  options: {
    base?: string;
    canonicalPath?: string;
    status?: number;
    contentType?: string;
  } = {}
): Response {
  const {
    base,
    canonicalPath,
    status = 200,
    contentType = "text/markdown",
  } = options;
  const headers: Record<string, string> = {
    "Content-Type": `${contentType}; charset=utf-8`,
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    Vary: "Accept",
  };
  if (base && canonicalPath) {
    headers.Link = `<${normalizeBase(base)}${canonicalPath}>; rel="canonical"`;
  }
  return new Response(body, { status, headers });
}
