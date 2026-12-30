import { MAX_COMPARE } from "../lib/constants";
import { onPage } from "./lifecycle";

/** The shortlist and compare list. They live in this browser and are shared by every page. */
export type ListName = "saved" | "compare";
const KEYS: Record<ListName, string> = { saved: "sob-explorer:shortlist", compare: "sob-explorer:compare" };
const lists: Record<ListName, string[]> = { saved: read("saved"), compare: read("compare") };

function read(name: ListName): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEYS[name]) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && /^[a-z0-9-]+$/.test(v)) : [];
  } catch { return []; }
}

export const getList = (name: ListName) => [...lists[name]];
export function setList(name: ListName, ids: string[]) {
  lists[name] = name === "compare" ? ids.slice(0, MAX_COMPARE) : ids;
  // Storage can be blocked. The lists then last until the page closes.
  try { localStorage.setItem(KEYS[name], JSON.stringify(lists[name])); } catch { /* keep in memory */ }
  changed();
}
function changed() {
  paint();
  document.dispatchEvent(new CustomEvent("lists"));
}

let timer: number | undefined;
export function toast(message: string) {
  const box = document.getElementById("toast")!;
  box.textContent = message;
  box.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => { box.hidden = true; }, 3500);
}

export async function copy(text: string, done: string) {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast("Copying was blocked. Select the text and copy it yourself."); }
}

/** Updates every shortlist and compare control on the page. */
export function paint() {
  for (const button of document.querySelectorAll<HTMLElement>("[data-save], [data-compare]")) {
    const name: ListName = button.dataset.save ? "saved" : "compare";
    const on = lists[name].includes((button.dataset.save ?? button.dataset.compare)!);
    button.setAttribute("aria-pressed", String(on));
    button.textContent = name === "saved" ? (on ? "Shortlisted" : "Shortlist") : on ? "Comparing" : "Compare";
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-count-of]")) el.textContent = String(lists[el.dataset.countOf as ListName].length);
}

document.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLElement>("[data-save], [data-compare], [data-copy-link]");
  if (!button) return;
  if (button.dataset.copyLink !== undefined) { void copy(location.origin + button.dataset.copyLink, "Link copied"); return; }
  const name: ListName = button.dataset.save ? "saved" : "compare";
  const id = (button.dataset.save ?? button.dataset.compare)!;
  const list = getList(name);
  if (list.includes(id)) setList(name, list.filter((x) => x !== id));
  else if (name === "compare" && list.length >= MAX_COMPARE) toast(`You can compare up to ${MAX_COMPARE} orgs. Remove one first.`);
  else setList(name, [...list, id]);
});

// Keep other open tabs in step.
addEventListener("storage", (event) => {
  for (const name of ["saved", "compare"] as const) if (event.key === KEYS[name]) { lists[name] = read(name); changed(); }
});
// A page restored by the Back button may be showing old lists.
addEventListener("pageshow", (event) => { if (event.persisted) { lists.saved = read("saved"); lists.compare = read("compare"); changed(); } });

/* Org logos sit on top of the letters, and disappear if they can't load. */
onPage("body", (body) => {
  for (const img of body.querySelectorAll<HTMLImageElement>(".mono img")) {
    if (img.complete && !img.naturalWidth) img.remove();
    else img.addEventListener("error", () => img.remove());
  }
  paint();
});
