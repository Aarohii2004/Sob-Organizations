import { AREAS, LATEST, SUMMERS } from "./constants";
import type { OrgSummary } from "./orgs";

export const PICKS = {
  latest: { label: "Took part in 2026", test: (o: OrgSummary) => o.summers.includes(LATEST) },
  design: { label: "Has design work", test: (o: OrgSummary) => o.stack.includes("Design") || o.ideas.some((i) => i.track === "designer") },
  regular: { label: "Three or more summers", test: (o: OrgSummary) => o.summers.length > 2 },
  fresh: { label: "New in 2026", test: (o: OrgSummary) => o.summers.length === 1 && o.summers[0] === LATEST },
};
export type Pick = keyof typeof PICKS;
export type Group = "pick" | "summer" | "area" | "stack" | "topic";
export type Sort = "recent" | "projects" | "summers" | "ideas" | "name" | "stars";

export interface Filters { q: string; sort: Sort; pick: string[]; summer: string[]; area: string[]; stack: string[]; topic: string[] }
export const emptyFilters = (): Filters => ({ q: "", sort: "recent", pick: [], summer: [], area: [], stack: [], topic: [] });

const GROUPS: Group[] = ["pick", "summer", "area", "stack", "topic"];
const SORTS: Record<Sort, (a: OrgSummary, b: OrgSummary) => number> = {
  recent: (a, b) => b.summers[0] - a.summers[0] || b.projects - a.projects || b.ideas.length - a.ideas.length,
  projects: (a, b) => b.projects - a.projects,
  summers: (a, b) => b.summers.length - a.summers.length || b.projects - a.projects,
  ideas: (a, b) => b.ideas.length - a.ideas.length || b.projects - a.projects,
  name: () => 0,
  stars: (a, b) => (b.stars ?? -1) - (a.stars ?? -1),
};

/** Does the org have this one filter value? */
export function has(org: OrgSummary, group: Group, value: string): boolean {
  if (group === "pick") return value in PICKS && PICKS[value as Pick].test(org);
  if (group === "summer") return org.summers.includes(Number(value));
  if (group === "area") return org.area === value;
  if (group === "topic") return org.topics.includes(value);
  return org.stack.includes(value);
}

/**
 * Values inside a group widen the result, groups narrow it. Quick picks all have to match.
 * `skip` leaves one group out, which is how the counts beside each option are made.
 */
export function matches(org: OrgSummary, f: Filters, skip?: Group): boolean {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.every((w) => org.search.includes(w))) return false;
  return GROUPS.every((g) => {
    if (g === skip || !f[g].length) return true;
    return g === "pick" ? f.pick.every((v) => has(org, g, v)) : f[g].some((v) => has(org, g, v));
  });
}

export const sortOrgs = (list: OrgSummary[], sort: Sort) =>
  [...list].sort((a, b) => SORTS[sort](a, b) || a.name.localeCompare(b.name));

export const isActive = (f: Filters) => Boolean(f.q || GROUPS.some((g) => f[g].length));

export function toQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  for (const g of GROUPS) for (const v of f[g]) p.append(g, v);
  if (f.sort !== "recent") p.set("sort", f.sort);
  return p.toString();
}

/** Reads a shared link. Values that don't exist are dropped. */
export function fromQuery(query: string, stacks: string[], topics: string[]): Filters {
  const p = new URLSearchParams(query);
  const sort = p.get("sort") as Sort;
  const known = (g: Group, ok: (v: string) => boolean) => [...new Set(p.getAll(g).filter(ok))];
  return {
    q: p.get("q") ?? "",
    sort: Object.hasOwn(SORTS, sort ?? "") ? sort : "recent",
    pick: known("pick", (v) => Object.hasOwn(PICKS, v)),
    summer: known("summer", (v) => (SUMMERS as readonly number[]).includes(Number(v))),
    area: known("area", (v) => Object.hasOwn(AREAS, v)),
    stack: known("stack", (v) => stacks.includes(v)),
    topic: known("topic", (v) => topics.includes(v)),
  };
}
