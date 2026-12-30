import { AREAS } from "../lib/constants";
import { matchOrgs, type Wish } from "../lib/match";
import { esc, orgData } from "./data";
import { onPage } from "./lifecycle";
import { recall, remember } from "./session";

const start: Wish = { stack: ["Rust"], area: ["p2p"], track: "developer" };

/** Your last picks in this tab, checked in case the saved text is old or broken. */
function lastWish(stacks: string[]): Wish {
  try {
    const saved = JSON.parse(recall("match")) as Partial<Wish>;
    return {
      stack: saved.stack!.filter((s) => stacks.includes(s)),
      area: saved.area!.filter((a) => Object.hasOwn(AREAS, a)),
      track: saved.track === "designer" ? "designer" : "developer",
    };
  } catch { return structuredClone(start); }
}

onPage("#match", (root) => {
  const { orgs } = orgData();
  const buttons = root.querySelectorAll<HTMLElement>("[data-wish]");
  const wish = lastWish(orgs.flatMap((o) => o.stack));

  function render() {
    for (const b of buttons) {
      const group = b.dataset.wish as keyof Wish, value = b.dataset.value!;
      b.setAttribute("aria-pressed", String(group === "track" ? wish.track === value : (wish[group] as string[]).includes(value)));
    }
    document.getElementById("res")!.innerHTML = matchOrgs(orgs, wish).map(({ org, reason }) =>
      `<li><div class="mono${org.area === "wallet" ? " dk" : ""}" style="--k:var(--${org.area})" aria-hidden="true">${esc(org.short)}</div><div><a href="/organizations/${org.id}/">${esc(org.name)}</a></div><p>${esc(reason)}</p></li>`,
    ).join("") || '<li><p style="grid-column:1/-1">No org fits that mix. Add another language or area.</p></li>';
  }

  for (const b of buttons) b.addEventListener("click", () => {
    const group = b.dataset.wish as keyof Wish, value = b.dataset.value!;
    if (group === "track") wish.track = value as Wish["track"];
    else {
      const list = wish[group] as string[];
      (wish[group] as string[]) = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    }
    remember("match", JSON.stringify(wish));
    render();
  });
  render();
});
