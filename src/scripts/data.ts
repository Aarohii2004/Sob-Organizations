import type { OrgSummary } from "../lib/orgs";

let cache: { orgs: OrgSummary[]; byId: Map<string, OrgSummary> } | undefined;

/** The org list from OrgDataJson.astro. It is the same on every page, so it is parsed once per visit. */
export function orgData() {
  if (!cache) {
    const orgs = JSON.parse(document.getElementById("data")!.textContent!) as OrgSummary[];
    cache = { orgs, byId: new Map(orgs.map((o) => [o.id, o])) };
  }
  return cache;
}
export const esc = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
