import { aiPrompt, type Level } from "../lib/prompt";
import { onPage } from "./lifecycle";
import { copy } from "./lists";

/** The "Find with AI" dialog. */
onPage("#ai", (root) => {
  const dialog = root as HTMLDialogElement;
  const button = document.getElementById("ai-copy")!;
  const prompt = document.getElementById("ai-prompt") as HTMLTextAreaElement;
  const setPrompt = (level: Level) => { prompt.value = aiPrompt(level, location.origin); button.textContent = "Copy prompt"; };

  document.getElementById("ai-open")!.addEventListener("click", () => dialog.showModal());
  document.getElementById("ai-close")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  for (const radio of dialog.querySelectorAll<HTMLInputElement>("[name='level']")) radio.addEventListener("change", () => setPrompt(radio.value as Level));
  // The confirmation can't show above an open dialog, so the button says it.
  button.addEventListener("click", () => void copy(prompt.value, "Prompt copied").then(() => { button.textContent = document.getElementById("toast")!.textContent; }));
  setPrompt("beginner");
});
