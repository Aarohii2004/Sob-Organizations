import { emptyFilters, fromQuery, has, isActive, matches, sortOrgs, toQuery, type Group, type Sort } from "../lib/filter";
import { matchOrgs, type Wish } from "../lib/match";
import { aiPrompt, type Level } from "../lib/prompt";
import { esc, orgs, byId } from "./data";
import { copy, getList } from "./lists";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

let filters = fromQuery(location.search, orgs.flatMap((o) => o.stack), orgs.flatMap((o) => o.topics));

/* Explore */
const cards = new Map(all(".card").map((c) => [c.dataset.id!, c]));
const boxes = all<HTMLInputElement>("#fil input[data-group]");
const buttons = all("#top [data-group]");
const tiles = all(".tile");

function render() {
  const shown = sortOrgs(orgs.filter((o) => matches(o, filters)), filters.sort);
  const ids = new Set(shown.map((o) => o.id));
  const active = isActive(filters);

  for (const [id, card] of cards) card.hidden = !ids.has(id);
  $("grid").append(...shown.map((o) => cards.get(o.id)!));
  $("count").textContent = active ? `${shown.length} of ${orgs.length} organizations` : `${orgs.length} organizations since 2021`;
  $("clear").hidden = !active;
  $("none").hidden = shown.length > 0;

  for (const t of tiles) t.classList.toggle("off", active && !ids.has(t.dataset.org!));
  for (const b of buttons) b.setAttribute("aria-pressed", String(filters[b.dataset.group as Group].includes(b.dataset.value!)));
  for (const box of boxes) {
    const group = box.dataset.group as Group, value = box.dataset.value!;
    box.checked = filters[group].includes(value);
    const n = orgs.filter((o) => matches(o, filters, group === "pick" ? undefined : group) && has(o, group, value)).length;
    box.parentElement!.querySelector("[data-count]")!.textContent = String(n);
  }
  paintGroups();
}

/** Long filter groups show the first few, plus anything ticked or searched for. */
const open = new Set<string>();
function paintGroups() {
  for (const set of all("#fil fieldset")) {
    const id = set.dataset.filter!, find = set.querySelector<HTMLInputElement>(".find"), more = set.querySelector<HTMLElement>(".more");
    if (!find || !more) continue;
    const words = find.value.trim().toLowerCase();
    set.querySelectorAll("label").forEach((label, i) => {
      const box = label.querySelector("input")!;
      label.hidden = words ? !box.dataset.value!.toLowerCase().includes(words) : !(open.has(id) || i < 8 || box.checked);
    });
    more.hidden = Boolean(words);
    more.textContent = open.has(id) ? "Show fewer" : more.dataset.all!;
    more.setAttribute("aria-expanded", String(open.has(id)));
  }
}

/** The bar that follows you while you pick orgs to compare. */
function paintTray() {
  const picked = getList("compare").filter((id) => byId.has(id));
  $("tray").hidden = !picked.length;
  $("tray").innerHTML = `<b>${picked.map((id) => esc(byId.get(id)!.name)).join(", ")}</b>${picked.length > 1 ? '<a class="btn solid" href="/compare/">Compare</a>' : "<span>Add one more to compare</span>"}`;
}

function update() {
  const query = toQuery(filters);
  history.replaceState(null, "", (query ? `?${query}` : location.pathname) + location.hash);
  render();
}

/* Match me */
const wish: Wish = { stack: ["Rust"], area: ["p2p"], track: "developer" };
function renderMatches() {
  for (const b of all("[data-wish]")) {
    const group = b.dataset.wish as keyof Wish, value = b.dataset.value!;
    b.setAttribute("aria-pressed", String(group === "track" ? wish.track === value : wish[group].includes(value)));
  }
  $("res").innerHTML = matchOrgs(orgs, wish).map(({ org, reason }) =>
    `<li><div class="mono${org.area === "wallet" ? " dk" : ""}" style="--k:var(--${org.area})" aria-hidden="true">${esc(org.short)}</div><div><a href="/organizations/${org.id}/">${esc(org.name)}</a></div><p>${esc(reason)}</p></li>`,
  ).join("") || '<li><p style="grid-column:1/-1">No org fits that mix. Add another language or area.</p></li>';
}

/* Events */
document.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest("button");
  if (!button) return;
  const { group, value, more, wish: part } = button.dataset;
  if (group) { filters[group as Group] = toggle(filters[group as Group], value!); update(); }
  else if (more) { if (!open.delete(more)) open.add(more); paintGroups(); }
  else if (part === "track") { wish.track = value as Wish["track"]; renderMatches(); }
  else if (part) { const g = part as "stack" | "area"; wish[g] = toggle(wish[g], value!); renderMatches(); }
  else if (button.id === "clear") { filters = { ...emptyFilters(), sort: filters.sort }; $<HTMLInputElement>("q").value = ""; update(); $("q").focus(); }
  else if (button.id === "ai-open") $<HTMLDialogElement>("ai").showModal();
  else if (button.id === "ai-close") $<HTMLDialogElement>("ai").close();
  else if (button.id === "ai-copy") {
    // The confirmation can't show above an open dialog, so the button says it.
    void copy($<HTMLTextAreaElement>("ai-prompt").value, "Prompt copied").then(() => { button.textContent = $("toast").textContent!; });
  }
});
$("fil").addEventListener("change", (event) => {
  const { group, value } = (event.target as HTMLInputElement).dataset;
  if (group) { filters[group as Group] = toggle(filters[group as Group], value!); update(); }
});
for (const find of all(".find")) find.addEventListener("input", paintGroups);
const setPrompt = (level: Level) => { $<HTMLTextAreaElement>("ai-prompt").value = aiPrompt(level, location.origin); $("ai-copy").textContent = "Copy prompt"; };
for (const radio of all<HTMLInputElement>("[name='level']")) radio.addEventListener("change", () => setPrompt(radio.value as Level));
$("ai").addEventListener("click", (event) => { if (event.target === $("ai")) $<HTMLDialogElement>("ai").close(); });
document.addEventListener("lists", paintTray);
$("q").addEventListener("input", (event) => { filters.q = (event.target as HTMLInputElement).value.trim(); update(); });
$("sort").addEventListener("change", (event) => { filters.sort = (event.target as HTMLSelectElement).value as Sort; update(); });

const tip = $("tip"), chain = $("chain");
chain.addEventListener("pointermove", (event) => {
  const tile = (event.target as HTMLElement).closest<HTMLElement>(".tile");
  tip.hidden = !tile || event.pointerType === "touch";
  if (!tile) return;
  tip.textContent = tile.dataset.tip!;
  tip.style.left = `${Math.min(event.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`;
  tip.style.top = `${event.clientY + 18}px`;
});
chain.addEventListener("pointerleave", () => { tip.hidden = true; });

$<HTMLInputElement>("q").value = filters.q;
$<HTMLSelectElement>("sort").value = filters.sort;
$<HTMLDetailsElement>("fil").open = innerWidth > 860;
if (innerWidth < 900) chain.scrollLeft = document.querySelector<HTMLElement>(".next")!.offsetWidth + 18;
render();
paintTray();
renderMatches();
setPrompt("beginner");
