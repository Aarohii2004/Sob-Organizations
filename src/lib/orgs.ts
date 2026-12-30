import type { CollectionEntry } from "astro:content";
import { LATEST, SUMMERS, type Area } from "./constants";

export type OrgData = CollectionEntry<"organizations">["data"];
export interface RepoStats { stars: number; goodFirstIssues: number; pushed: string }

/** The small record the browser gets for each org. */
export interface OrgSummary {
  id: string; name: string; short: string; area: Area; stack: string[]; topics: string[]; github?: string;
  summers: number[]; projects: number; ideas: { title: string; track: string }[];
  latest?: { year: number; titles: string[] };
  stars?: number; search: string;
}

export const studentsIn = (org: OrgData, year: number) => (org.projects[year] ?? []).reduce((n, p) => n + p.students, 0);
export const tookPart = (org: OrgData, year: number) => (year === LATEST ? org.in2026 : year in org.projects);

export function summarize(id: string, org: OrgData, stats?: RepoStats): OrgSummary {
  const summers = SUMMERS.filter((y) => tookPart(org, y));
  const latest = summers.find((y) => org.projects[y]);
  return {
    id, name: org.name, short: org.short, area: org.area, stack: org.stack, topics: org.topics, github: org.github, summers,
    projects: SUMMERS.reduce((n, y) => n + studentsIn(org, y), 0),
    ideas: org.ideas2026.map(({ title, track }) => ({ title, track })),
    latest: latest ? { year: latest, titles: org.projects[latest].map((p) => p.title) } : undefined,
    stars: stats?.stars,
    search: [org.name, org.description, ...org.stack, ...org.topics, ...org.ideas2026.flatMap((i) => [i.title, i.summary]), ...Object.values(org.projects).flat().map((p) => p.title)].join(" ").toLowerCase(),
  };
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** "C++" becomes "cpp", "React Native" becomes "react-native". */
export const slug = (s: string) => s.toLowerCase().replace(/\+/g, "p").replace(/#/g, "sharp").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Reads ids from a shared link: known, unique, in order, up to a limit. */
export const idsFromQuery = (query: string, known: (id: string) => boolean, max = Infinity) =>
  [...new Set((new URLSearchParams(query).get("orgs") ?? "").split(",").filter(known))].slice(0, max);
