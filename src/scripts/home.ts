import { emptyFilters, fromQuery, isActive, matches, toQuery, type Group } from "../lib/filter";
import { orgData } from "./data";
import { onPage } from "./lifecycle";
import { recall, remember } from "./session";

/** The blocks. Picking a summer or area dims the other tiles, and the same filters open on the organizations page. */
onPage("#chain", (chain) => {
  const { orgs } = orgData();
  const $ = (id: string) => document.getElementById(id)!;
  const tiles = chain.querySelectorAll<HTMLElement>(".tile");
  const buttons = document.querySelectorAll<HTMLElement>("#top [data-group]");
  let filters = fromQuery(recall("filters"), orgs.flatMap((o) => o.stack), orgs.flatMap((o) => o.topics));

  function render() {
    const active = isActive(filters);
    const ids = new Set(orgs.filter((o) => matches(o, filters)).map((o) => o.id));
    for (const t of tiles) t.classList.toggle("off", active && !ids.has(t.dataset.org!));
    for (const b of buttons) b.setAttribute("aria-pressed", String(filters[b.dataset.group as Group].includes(b.dataset.value!)));
    $("picked").hidden = !active;
    $("picked-count").textContent = `${ids.size} of ${orgs.length} organizations`;
  }
  const update = () => { remember("filters", toQuery(filters)); render(); };

  for (const b of buttons) b.addEventListener("click", () => {
    const group = b.dataset.group as Group, value = b.dataset.value!, list = filters[group];
    filters[group] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    update();
  });
  $("clear").addEventListener("click", () => { filters = { ...emptyFilters(), sort: filters.sort }; update(); });

  const tip = $("tip");
  chain.addEventListener("pointermove", (event) => {
    const tile = (event.target as HTMLElement).closest<HTMLElement>(".tile");
    tip.hidden = !tile || event.pointerType === "touch";
    if (!tile) return;
    tip.textContent = tile.dataset.tip!;
    tip.style.left = `${Math.min(event.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${event.clientY + 18}px`;
  });
  chain.addEventListener("pointerleave", () => { tip.hidden = true; });

  if (innerWidth < 900) chain.scrollLeft = chain.querySelector<HTMLElement>(".next")!.offsetWidth + 18;
  render();
});
