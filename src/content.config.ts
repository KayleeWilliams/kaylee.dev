import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const site = defineCollection({
  loader: glob({ base: "./content/site", pattern: "*.md" }),
  schema: z.object({
    title: z.string(),
  }),
});

const projects = defineCollection({
  loader: glob({ base: "./content/projects", pattern: "*.md" }),
  schema: z.object({
    active: z.boolean().default(true),
    date: z.string().optional(),
    description: z.string(),
    featured: z
      .object({
        subject: z.string(),
        links: z.record(z.string(), z.string().url()),
      })
      .optional(),
    github: z.string().url(),
    order: z.number(),
    showStars: z.boolean().optional(),
    tags: z.array(z.string()),
    title: z.string(),
    url: z.string().url().optional(),
  }),
});

const experience = defineCollection({
  loader: glob({ base: "./content/experience", pattern: "*.md" }),
  schema: z.object({
    company: z.string(),
    description: z.string(),
    disableDetails: z.boolean().optional(),
    endDate: z.string().optional(),
    logo: z.string(),
    logoDark: z.string().optional(),
    role: z.string(),
    startDate: z.string(),
    tech: z.array(z.string()),
    url: z.string().url().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ base: "./content/blog", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, experience, projects, site };
