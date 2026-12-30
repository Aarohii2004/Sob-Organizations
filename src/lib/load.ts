import { getCollection } from "astro:content";
import stats from "../../data/github-stats.json";
import { REPO } from "./constants";
import { slug, summarize, type RepoStats } from "./orgs";

const repos = stats.repos as Record<string, RepoStats>;
const entries = (await getCollection("organizations")).sort((a, b) => a.data.name.localeCompare(b.data.name));

export const orgs = entries.map(({ id, data }) => {
  const repo = data.github ? repos[data.github] : undefined;
  return { id, data, stats: repo, summary: summarize(id, data, repo) };
});
export const hasStats = orgs.some((o) => o.stats);
/** Stars of this site's own repo, once the stats workflow has run. */
export const ownStars = repos[REPO]?.stars;

/** Every value of a field, most used first. */
const ranked = (pick: (o: (typeof orgs)[number]) => string[]) => {
  const counts = new Map<string, number>();
  for (const o of orgs) for (const v of pick(o)) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};
// "Design" is covered by the "Has design work" pick.
export const stackCounts = ranked((o) => o.data.stack.filter((s) => s !== "Design"));
export const topicCounts = ranked((o) => o.data.topics);

/** Technologies used by at least three orgs get their own page. */
export const technologies = stackCounts.filter(([, n]) => n > 2).map(([name]) => ({ name, slug: slug(name) }));
export const technologyUrl = (name: string) => {
  const page = technologies.find((t) => t.name === name);
  return page ? `/technology/${page.slug}/` : `/organizations/?stack=${encodeURIComponent(name)}`;
};
export type LoadedOrg = (typeof orgs)[number];
