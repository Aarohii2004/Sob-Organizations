import type { OrgSummary } from "../lib/orgs";

export const orgs = JSON.parse(document.getElementById("data")!.textContent!) as OrgSummary[];
export const byId = new Map(orgs.map((o) => [o.id, o]));
export const esc = (s: string | number) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
