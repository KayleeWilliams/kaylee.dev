import { personConfig } from "@/lib/site-config";

export type SeoKey =
  | "home"
  | "projects"
  | "blog"
  | "experience"
  | "connect"
  | "share";

/**
 * Single source of truth for per-page <title> (≤60 chars) and meta description
 * (≤160 chars). Consumed by the HTML pages (BaseLayout) and the Markdown
 * mirrors (agent-markdown) so they can never drift.
 */
export const pageSeo: Record<SeoKey, { title: string; description: string }> = {
  home: {
    title: "Kaylee Williams, founding engineer at Inth",
    description: personConfig.description,
  },
  projects: {
    title: "Projects by Kaylee Williams",
    description:
      "Explore the Inth SDK, c15t and CookieBench. See how Kaylee Williams removed a network request from server-rendered consent banners.",
  },
  blog: {
    title: "Writing by Kaylee Williams",
    description:
      "Essays and engineering posts by Kaylee Williams on privacy, browser performance, coding agents and developer tools.",
  },
  experience: {
    title: "Experience and talks by Kaylee Williams",
    description:
      "Kaylee Williams is a founding engineer at Inth, working on consent SDKs and audit tools. See past roles, talks and judging.",
  },
  connect: {
    title: "Connect with Kaylee Williams",
    description:
      "Contact Kaylee Williams about speaking, privacy engineering or open-source work. Find her on GitHub, LinkedIn, X and Bluesky.",
  },
  share: {
    title: "Scan to connect with Kaylee Williams",
    description: "Scan this QR code to open Kaylee Williams' contact links.",
  },
};

/**
 * Records lives outside SeoKey because it has its own Markdown renderer
 * (records.md.ts), not the shared per-page mirror keyed by PageKey.
 */
export const recordsSeo = {
  title: "Kaylee Williams' Record Collection",
  description:
    "See the records and CDs Kaylee Williams owns. The collection loads from Discogs and includes album art and song previews.",
};
