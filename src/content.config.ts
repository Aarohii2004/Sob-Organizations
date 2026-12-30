import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { AREA_IDS } from "./lib/constants";

// One JSON file per organization. The build fails if a file breaks these rules.
const organizations = defineCollection({
  loader: glob({ pattern: "*.json", base: "./data/organizations" }),
  schema: z.strictObject({
    name: z.string().min(1),
    /** Two letters, shown on tiles too small for the name. */
    short: z.string().min(1).max(2),
    area: z.enum(AREA_IDS),
    description: z.string().min(10).max(120),
    stack: z.array(z.string()).min(1),
    topics: z.array(z.string()).min(1),
    /** "owner/repo", or just "owner" when there is no single main repo. */
    github: z.string().regex(/^[\w.-]+(\/[\w.-]+)?$/).optional(),
    /** A file in public/logos, such as /logos/kern.webp, or a GitHub account whose picture is the project logo. Leave out personal accounts. */
    logo: z.string().regex(/^(\/logos\/[a-z0-9-]+\.webp|[A-Za-z0-9-]+)$/).optional(),
    website: z.url().optional(),
    /** The org's own page on summerofbitcoin.org. */
    official2026: z.url().optional(),
    chat: z.strictObject({ label: z.string(), url: z.url().optional() }).optional(),
    in2026: z.boolean(),
    ideas2026: z.array(z.strictObject({ title: z.string(), track: z.enum(["developer", "designer"]), summary: z.string() })),
    projects: z.record(z.string().regex(/^20\d\d$/), z.array(z.strictObject({ title: z.string(), students: z.number().int().positive() })).min(1)),
  }),
});

export const collections = { organizations };
