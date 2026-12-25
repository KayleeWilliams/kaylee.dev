import person from "@/content/site/person.json";
import socials from "@/content/site/socials.json";

export type PersonConfig = typeof person;
type SocialConfig = (typeof socials)[number] & {
  icon: "github" | "linkedin" | "x" | "bluesky";
};

export interface Appearance {
  date?: string;
  event: string;
  eventUrl?: string;
  title: string;
  type?: "talk" | "judge";
  url?: string;
}

export const personConfig: PersonConfig = person;
export const socialConfig = socials as SocialConfig[];

export const primaryLinks = [
  { label: "Projects", href: "/projects" },
  { label: "Writing", href: "/blog" },
  { label: "Experience", href: "/experience" },
  { label: "Connect", href: "/connect" },
];

export const inthUrl = "https://inth.com";
