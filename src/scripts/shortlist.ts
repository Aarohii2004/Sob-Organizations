import { navigate } from "astro:transitions/client";
import { MAX_COMPARE } from "../lib/constants";
import { idsFromQuery, plural } from "../lib/orgs";
import { orgData } from "./data";
import { onPage } from "./lifecycle";
import { copy, getList, setList, toast } from "./lists";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

onPage("#save-all", (_, signal) => {
  const { byId } = orgData();
  const known = (id: string) => byId.has(id);
  const slots = new Map([...document.querySelectorAll<HTMLElement>("[data-slot]")].map((el) => [el.dataset.slot!, el]));

  // A shared link shows that person's list and leaves yours alone until you add to it.
  const shared = idsFromQuery(location.search, known);
  const isShared = shared.length > 0;
  const showing = () => (isShared ? shared : getList("saved").filter(known));

  function render() {
    const ids = showing();
    for (const [id, el] of slots) el.hidden = !ids.includes(id);
    $("grid").append(...ids.map((id) => slots.get(id)!));
    $("empty").hidden = ids.length > 0;
    for (const id of ["share", "compare-all", "clear"]) $<HTMLButtonElement>(id).disabled = !ids.length;
  }
  if (isShared) {
    document.querySelector("h1")!.textContent = "A shared shortlist";
    $("lead").textContent = `Someone sent you ${plural(shared.length, "org")}. Your own shortlist hasn't changed.`;
    for (const id of ["save-all", "mine"]) $(id).hidden = false;
    $("share").hidden = $("clear").hidden = true;
  }
  document.addEventListener("lists", render, { signal });
  $("save-all").addEventListener("click", () => { setList("saved", [...new Set([...getList("saved"), ...shared])]); toast("Added to your shortlist"); });
  $("share").addEventListener("click", () => void copy(`${location.origin}/shortlist/?orgs=${showing().join(",")}`, "Link copied"));
  $("compare-all").addEventListener("click", () => { void navigate(`/compare/?orgs=${showing().slice(0, MAX_COMPARE).join(",")}`); });
  $("clear").addEventListener("click", () => setList("saved", []));
  render();
});
