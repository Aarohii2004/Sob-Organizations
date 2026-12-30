import { AREAS, MAX_COMPARE } from "../lib/constants";
import { idsFromQuery, type OrgSummary } from "../lib/orgs";
import { esc, orgData } from "./data";
import { onPage, replaceUrl } from "./lifecycle";
import { copy, getList, setList, toast } from "./lists";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "None listed");
const rows: [string, (o: OrgSummary) => string][] = [
  ["Area", (o) => AREAS[o.area]],
  ["Stack", (o) => esc(o.stack.join(", "))],
  ["Topics", (o) => esc(o.topics.join(", "))],
  ["Summers", (o) => `${o.summers.length}: ${[...o.summers].reverse().join(", ")}`],
  ["Student projects", (o) => (o.projects ? String(o.projects) : "None listed")],
  ["Ideas for 2026", (o) => list(o.ideas.map((i) => i.title))],
  ["Latest projects", (o) => (o.latest ? `${o.latest.year}${list(o.latest.titles)}` : "None listed")],
  ["Code", (o) => (o.github ? `<a href="https://github.com/${esc(o.github)}">${esc(o.github)}</a>` : "Not listed")],
];

onPage("#table", (_, signal) => {
  const { byId } = orgData();
  const known = (id: string) => byId.has(id);

  function render() {
    const picked = getList("compare").filter(known);
    $("empty").hidden = picked.length > 0;
    $("table").hidden = !picked.length;
    $<HTMLButtonElement>("share").disabled = $<HTMLButtonElement>("clear").disabled = !picked.length;
    const orgs = picked.map((id) => byId.get(id)!);
    $("table").innerHTML = `<table><thead><tr><td></td>${orgs.map((o) => `<th scope="col"><a href="/organizations/${o.id}/">${esc(o.name)}</a><button data-remove="${o.id}" aria-label="Remove ${esc(o.name)}">Remove</button></th>`).join("")}</tr></thead><tbody>${rows.map(([label, cell]) => `<tr><th scope="row">${label}</th>${orgs.map((o) => `<td>${cell(o)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    replaceUrl(picked.length ? `?orgs=${picked.join(",")}` : location.pathname);
  }

  // A shared link replaces what was being compared.
  const shared = idsFromQuery(location.search, known, MAX_COMPARE);
  if (shared.length) setList("compare", shared);

  document.addEventListener("lists", render, { signal });
  document.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (button?.dataset.remove) setList("compare", getList("compare").filter((id) => id !== button.dataset.remove));
    else if (button?.id === "clear") setList("compare", []);
    else if (button?.id === "share") void copy(`${location.origin}/compare/?orgs=${getList("compare").filter(known).join(",")}`, "Link copied");
  }, { signal });
  $("add").addEventListener("change", (event) => {
    const select = event.target as HTMLSelectElement, id = select.value;
    select.value = "";
    const now = getList("compare");
    if (!id) return;
    if (now.includes(id)) toast("That org is already here.");
    else if (now.length >= MAX_COMPARE) toast(`You can compare up to ${MAX_COMPARE} orgs. Remove one first.`);
    else setList("compare", [...now, id]);
  });
  render();
});
