import { onPage } from "./lifecycle";
import { paintOrgLinks } from "./session";

/** The phone menu, the header dropdowns, and links that remember your filters. */
onPage("body", (body, signal) => {
  paintOrgLinks();
  const button = body.querySelector<HTMLElement>("[data-menu]");
  button?.addEventListener("click", () => {
    const open = button.closest(".nav")!.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
  });

  // Dropdowns are <details>, so they open without this. It closes them on Escape or a click elsewhere.
  const opened = () => body.querySelector<HTMLDetailsElement>(".drop[open]");
  document.addEventListener("click", (event) => {
    const drop = opened();
    if (drop && !drop.contains(event.target as Node)) drop.open = false;
  }, { signal });
  document.addEventListener("keydown", (event) => {
    const drop = opened();
    if (event.key !== "Escape" || !drop) return;
    if (drop.contains(document.activeElement)) drop.querySelector("summary")!.focus();
    drop.open = false;
  }, { signal });
});
