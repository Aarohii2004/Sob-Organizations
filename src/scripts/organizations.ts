import { emptyFilters, fromQuery, has, isActive, matches, sortOrgs, toQuery, type Group, type Sort } from "../lib/filter";
import { orgData, esc } from "./data";
import { onPage, replaceUrl } from "./lifecycle";
import { getList } from "./lists";
import { remember } from "./session";

/** Cards per "Load more". It divides by 2, 3 and 4, so the last row is full. */
const PAGE = 24;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

onPage("#fil", (fil, signal) => {
  const { orgs, byId } = orgData();
  const cards = new Map([...document.querySelectorAll<HTMLElement>("#grid .card")].map((c) => [c.dataset.id!, c]));
  const boxes = fil.querySelectorAll<HTMLInputElement>("input[data-group]");
  const wide = matchMedia("(min-width: 861px)");
  const q = $<HTMLInputElement>("q"), sort = $<HTMLSelectElement>("sort");
  // The address is the source of truth, so links, refresh and the Back button all agree.
  let filters = fromQuery(location.search, orgs.flatMap((o) => o.stack), orgs.flatMap((o) => o.topics));

  // How many cards are open. It is kept with the history entry, so Back returns to the same spot.
  let limit = Math.max(PAGE, Number(history.state?.shown) || 0);
  function setLimit(value: number) {
    limit = value;
    history.replaceState({ ...history.state, shown: value }, "");
  }

  function render() {
    const shown = sortOrgs(orgs.filter((o) => matches(o, filters)), filters.sort);
    const ids = new Set(shown.slice(0, limit).map((o) => o.id));
    const left = shown.length - ids.size;
    const active = isActive(filters);
    for (const [id, card] of cards) card.hidden = !ids.has(id);
    $("grid").append(...shown.map((o) => cards.get(o.id)!));
    $("count").textContent = active ? `${shown.length} of ${orgs.length} organizations` : `${orgs.length} organizations since 2021`;
    $("clear").hidden = !active;
    $("none").hidden = shown.length > 0;
    $("load").hidden = !left;
    $("load").textContent = `Load more (${left} remaining)`;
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
    for (const set of fil.querySelectorAll<HTMLElement>("fieldset")) {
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
    replaceUrl(query ? `?${query}` : location.pathname);
    remember("filters", query);
    setLimit(PAGE);
    render();
  }

  $("load").addEventListener("click", () => {
    const first = limit;
    setLimit(limit + PAGE);
    render();
    // Keyboard users carry on from the first new card.
    document.querySelectorAll<HTMLElement>("#grid .card:not([hidden]) .ct a")[first]?.focus({ preventScroll: true });
  });

  fil.addEventListener("change", (event) => {
    const { group, value } = (event.target as HTMLInputElement).dataset;
    if (!group) return;
    const list = filters[group as Group];
    filters[group as Group] = list.includes(value!) ? list.filter((v) => v !== value) : [...list, value!];
    update();
    // The filters stay in view far down the list, so bring the new results back to their start.
    const results = fil.parentElement!;
    if (wide.matches && results.getBoundingClientRect().top < 0) results.scrollIntoView({ behavior: "instant" });
  });
  for (const find of fil.querySelectorAll(".find")) find.addEventListener("input", paintGroups);
  for (const more of fil.querySelectorAll<HTMLElement>(".more")) more.addEventListener("click", () => {
    const id = more.dataset.more!;
    if (!open.delete(id)) open.add(id);
    paintGroups();
  });
  $("clear").addEventListener("click", () => { filters = { ...emptyFilters(), sort: filters.sort }; q.value = ""; update(); q.focus(); });
  q.addEventListener("input", () => { filters.q = q.value.trim(); update(); });
  sort.addEventListener("change", () => { filters.sort = sort.value as Sort; update(); });
  document.addEventListener("lists", paintTray, { signal });

  // The filters scroll on their own, so they end at the bottom of the window wherever the page is.
  const fit = () => {
    const top = Math.max(0, fil.parentElement!.getBoundingClientRect().top);
    fil.style.setProperty("--room", `${Math.max(240, innerHeight - top)}px`);
  };
  addEventListener("scroll", fit, { signal, passive: true });
  addEventListener("resize", fit, { signal });

  q.value = filters.q;
  sort.value = filters.sort;
  (fil as HTMLDetailsElement).open = innerWidth > 860;
  remember("filters", toQuery(filters));
  render();
  paintTray();
  // The router scrolls before this code folds the filters and hides cards, so go back to the saved spot again.
  const saved = Number(history.state?.scrollY) || 0;
  if (saved) scrollTo({ top: saved, behavior: "instant" });
  fit();
});
