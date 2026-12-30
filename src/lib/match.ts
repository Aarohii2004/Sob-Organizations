import { AREAS, LATEST } from "./constants";
import { plural, type OrgSummary } from "./orgs";

export interface Wish { stack: string[]; area: string[]; track: "developer" | "designer" }
export interface Match { org: OrgSummary; score: number; reason: string }

const inSentence = (s: string) => (s.startsWith("Lightning") || s.startsWith("Nostr") ? s : s[0].toLowerCase() + s.slice(1));

/** Scores every org against a wish and says why. The weights are plain on purpose, so they are easy to argue with. */
export function matchOrgs(orgs: OrgSummary[], wish: Wish, limit = 6): Match[] {
  const results: Match[] = [];
  for (const org of orgs) {
    const why: string[] = [];
    let score = 0;
    const shared = org.stack.filter((s) => wish.stack.includes(s));
    const ideas = org.ideas.filter((i) => i.track === wish.track).length;
    const takesDesign = org.stack.includes("Design");

    if (wish.track === "developer" && shared.length) { score += 3 + shared.length; why.push(`uses ${shared.join(" and ")}`); }
    if (wish.area.includes(org.area)) { score += 4; why.push(`works on ${inSentence(AREAS[org.area])}`); }
    const fits = score > 0;
    if (wish.track === "designer") {
      if (!takesDesign && !ideas) continue;
      if (takesDesign) { score += 3; why.push("takes designers"); }
    } else if (!fits && (wish.stack.length || wish.area.length)) continue;

    if (org.summers.includes(LATEST)) score += 3;
    if (ideas) { score += 2; why.push(`had ${plural(ideas, `${wish.track} idea`)} in ${LATEST}`); }
    else if (org.summers.includes(LATEST)) why.push(`took part in ${LATEST}`);
    score += Math.min(2, org.summers.length * 0.4);
    if (org.summers.length > 1) why.push(`took part in ${org.summers.length} summers`);

    const text = why.join(", ") || `last took part in ${org.summers[0]}`;
    results.push({ org, score, reason: `${text[0].toUpperCase()}${text.slice(1)}.` });
  }
  return results.sort((a, b) => b.score - a.score || b.org.projects - a.org.projects || a.org.name.localeCompare(b.org.name)).slice(0, limit);
}
