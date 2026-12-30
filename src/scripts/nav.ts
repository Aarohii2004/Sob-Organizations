import { onPage } from "./lifecycle";
import { paintOrgLinks } from "./session";

/** The phone menu, and links that remember your filters. */
onPage("body", (body) => {
  paintOrgLinks();
  const button = body.querySelector<HTMLElement>("[data-menu]");
  button?.addEventListener("click", () => {
    const open = button.closest(".nav")!.classList.toggle("open");
    button.setAttribute("aria-expanded", String(open));
  });
});
