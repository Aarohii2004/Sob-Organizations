/** The light and dark switch. Base.astro sets the first theme before the page is drawn. */
const KEY = "sob-explorer:theme";
type Theme = "light" | "dark";
const system = matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;
let chosen = read();

function read(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch { return null; }
}

function apply() {
  const theme: Theme = chosen ?? (system.matches ? "dark" : "light");
  root.dataset.theme = theme;
  const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
  for (const button of document.querySelectorAll<HTMLElement>("[data-theme-switch]")) {
    button.setAttribute("aria-label", label);
    button.title = label;
  }
}

document.addEventListener("click", (event) => {
  if (!(event.target as Element).closest("[data-theme-switch]")) return;
  chosen = root.dataset.theme === "dark" ? "light" : "dark";
  // Storage can be blocked. The choice then lasts until the page closes.
  try { localStorage.setItem(KEY, chosen); } catch { /* keep in memory */ }
  fade();
});

/** Fades the page into the new theme while the sun or moon turns into place. */
function fade() {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  const change = document.startViewTransition(() => {
    apply();
    for (const icon of document.querySelectorAll("[data-theme-switch] svg")) {
      icon.animate([{ transform: "rotate(-90deg) scale(.5)" }, { transform: "none" }], { duration: 350, easing: "ease-out" });
    }
  });
  // A page change or a second click can cut the fade short. The theme is still applied.
  change.ready.catch(() => {});
}

// Follow the device until someone chooses, and keep other tabs and restored pages in step.
system.addEventListener("change", apply);
addEventListener("storage", (event) => { if (event.key === KEY || event.key === null) { chosen = read(); apply(); } });
addEventListener("pageshow", (event) => { if (event.persisted) { chosen = read() ?? chosen; apply(); } });

// The router replaces the attributes on <html>. Put the theme on the new page first, because the phone menu
// only folds once it is set, and the page would be measured too tall. The buttons need their labels after.
document.addEventListener("astro:before-swap", (event) => {
  event.newDocument.documentElement.dataset.theme = root.dataset.theme;
});
document.addEventListener("astro:after-swap", apply);
apply();
