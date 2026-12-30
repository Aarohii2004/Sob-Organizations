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

  // Dropdowns are <details>, so they open without this. It closes them on Escape, a click elsewhere, or a link to a
  // section of the same page, which doesn't load a new header.
  const opened = () => body.querySelector<HTMLDetailsElement>(".drop[open]");
  document.addEventListener("click", (event) => {
    const drop = opened();
    const target = event.target as Element;
    if (!drop) return;
    if (!drop.contains(target)) drop.open = false;
    else if (target.closest("a")) {
      drop.open = false;
      drop.closest(".nav")!.classList.remove("open");
      button?.setAttribute("aria-expanded", "false");
    }
  }, { signal });
  document.addEventListener("keydown", (event) => {
    const drop = opened();
    if (event.key !== "Escape" || !drop) return;
    if (drop.contains(document.activeElement)) drop.querySelector("summary")!.focus();
    drop.open = false;
  }, { signal });
});
