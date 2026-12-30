/**
 * Runs `init` each time a page that contains `selector` is shown.
 * The client router swaps the body without reloading, and a module only runs once, so page code
 * starts here. Pass `signal` to listeners on document or window: it ends when the page is left.
 */
export function onPage(selector: string, init: (root: HTMLElement, signal: AbortSignal) => void) {
  let body: HTMLElement | undefined;
  let visit: AbortController | undefined;
  const start = () => {
    if (body === document.body) return;
    body = document.body;
    visit?.abort();
    visit = undefined;
    const root = document.querySelector<HTMLElement>(selector);
    if (!root) return;
    visit = new AbortController();
    init(root, visit.signal);
  };
  start();
  document.addEventListener("astro:after-swap", start);
}

/** Changes the address without a new history entry. The router keeps its scroll position in history.state. */
export const replaceUrl = (url: string) => history.replaceState(history.state, "", url);
