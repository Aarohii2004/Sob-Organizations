import { REPO } from "../lib/constants";
import { onPage } from "./lifecycle";

/** The live star count in the header. GitHub limits requests, so the answer is kept for an hour. */
const KEY = "sob-explorer:stars";
const HOUR = 3_600_000;
let known: { count: number; at: number } | undefined = read();
let asking: Promise<void> | undefined;

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Number.isInteger(saved?.count) && Number.isFinite(saved?.at) ? saved : undefined;
  } catch { return undefined; }
}

async function ask() {
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}`, { referrerPolicy: "no-referrer" });
    const count = response.ok ? (await response.json()).stargazers_count : undefined;
    if (!Number.isInteger(count)) return;
    known = { count, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(known)); } catch { /* keep in memory */ }
  } catch { /* offline or blocked: the star sign stays */ }
}

onPage("[data-stars]", () => {
  const paint = () => {
    if (known) document.querySelector("[data-stars]")!.textContent = known.count.toLocaleString("en-US");
  };
  paint();
  if (!known || Date.now() - known.at > HOUR) (asking ??= ask()).then(paint).finally(() => { asking = undefined; });
});
