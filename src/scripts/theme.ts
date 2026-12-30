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
  apply();
});

// Follow the device until someone chooses, and keep other tabs and restored pages in step.
system.addEventListener("change", apply);
addEventListener("storage", (event) => { if (event.key === KEY || event.key === null) { chosen = read(); apply(); } });
addEventListener("pageshow", (event) => { if (event.persisted) { chosen = read() ?? chosen; apply(); } });

// The router replaces the attributes on <html>, so set the theme again before the new page is drawn.
document.addEventListener("astro:after-swap", apply);
apply();
