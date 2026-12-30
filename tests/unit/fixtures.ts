import type { OrgSummary } from "../../src/lib/orgs";

export const org = (over: Partial<OrgSummary> & { id: string }): OrgSummary => ({
  name: over.id, short: "Xx", area: "ln", stack: ["Rust"], topics: ["testing"], summers: [2025], projects: 1, ideas: [], search: over.id.toLowerCase(), ...over,
});
