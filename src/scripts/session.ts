/** Choices that follow you between pages and last until the tab closes. */
type Name = "filters" | "match";
const memory: Partial<Record<Name, string>> = {};
const key = (name: Name) => `sob-explorer:${name}`;

export function recall(name: Name): string {
  try { return sessionStorage.getItem(key(name)) ?? ""; } catch { return memory[name] ?? ""; }
}
export function remember(name: Name, value: string) {
  memory[name] = value;
  // Storage can be blocked. The choice then lasts until the page reloads.
  try { sessionStorage.setItem(key(name), value); } catch { /* keep in memory */ }
  if (name === "filters") paintOrgLinks();
}

/** Links marked data-orgs-link go back to the list with the filters you had. */
export function paintOrgLinks() {
  const query = recall("filters");
  for (const a of document.querySelectorAll<HTMLAnchorElement>("a[data-orgs-link]")) a.href = `/organizations/${query ? `?${query}` : ""}`;
}
