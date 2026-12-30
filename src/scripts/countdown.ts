import { plural } from "../lib/orgs";
import { onPage } from "./lifecycle";

/** Fills every [data-countdown] with the time left. The hero and banner tick, sentences show days only. */
const two = (n: number) => String(n).padStart(2, "0");

onPage("body", (body, signal) => {
  const spots = body.querySelectorAll<HTMLElement>("[data-countdown]");
  if (!spots.length) return;
  const tick = () => {
    for (const el of spots) {
      const left = Math.floor((Date.parse(el.dataset.countdown!) - Date.now()) / 1000);
      if (left <= 0) { el.textContent = "check the official site"; continue; }
      const days = Math.floor(left / 86400);
      el.textContent = el.classList.contains("count")
        ? `${days}d ${two(Math.floor(left / 3600) % 24)}h ${two(Math.floor(left / 60) % 60)}m ${two(left % 60)}s`
        : plural(days, "day");
    }
  };
  tick();
  const timer = setInterval(tick, 1000);
  signal.addEventListener("abort", () => clearInterval(timer));
});
