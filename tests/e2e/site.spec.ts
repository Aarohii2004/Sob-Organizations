import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => { throw error; });
  // Logos come from GitHub. Tests shouldn't depend on it.
  await page.route("https://github.com/**", (route) => route.abort());
  await page.route("https://api.github.com/**", (route) => route.fulfill({ json: { stargazers_count: 1234 } }));
});

const visibleCards = ".card:not([hidden])";
const openFilters = (page: Page) =>
  page.evaluate(() => { document.querySelector<HTMLDetailsElement>("#fil")!.open = true; });

test("search narrows the list and the link can be shared", async ({ page }) => {
  await page.goto("/");
  await page.fill("#q", "fuzz");
  await expect(page.locator("#count")).toContainText("of 78");
  const count = await page.locator(visibleCards).count();
  expect(count).toBeGreaterThan(0);
  await expect(page).toHaveURL(/q=fuzz/);
  await page.reload();
  await expect(page.locator(visibleCards)).toHaveCount(count);
  await page.click("#clear");
  await expect(page.locator("#count")).toContainText("78 organizations");
  await expect(page.locator(visibleCards)).toHaveCount(24);
});

test("picking a summer on the landing page carries over to the list", async ({ page }) => {
  await page.goto("/landing/");
  await expect(page.locator("#picked")).toBeHidden();
  await page.locator(".bh[data-value='2024']").click();
  await expect(page.locator(".bh[data-value='2024']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#picked-count")).toHaveText("27 of 78 organizations");
  expect(await page.locator(".tile.off").count()).toBeGreaterThan(0);
  await page.click("#picked a");
  await expect(page).toHaveURL(/\/\?summer=2024$/);
  await expect(page.locator("#count")).toHaveText("27 of 78 organizations");
  await expect(page.locator(visibleCards)).toHaveCount(24);
});

test("long filter groups expand and can be searched", async ({ page }) => {
  await page.goto("/");
  await openFilters(page);
  const topics = page.locator("[data-filter='topic'] label:visible");
  await expect(topics).toHaveCount(8);
  await page.click("[data-more='topic']");
  expect(await topics.count()).toBeGreaterThan(50);
  await page.fill("#find-topic", "ecash");
  await expect(topics).toHaveCount(1);
  await topics.first().click();
  await expect(page.locator(visibleCards)).toHaveCount(1);
  await expect(page).toHaveURL(/topic=ecash/);
});

test("a tile opens the org page", async ({ page }) => {
  await page.goto("/landing/");
  await page.locator(".tile[data-org='braidpool']").first().click();
  await expect(page).toHaveURL(/organizations\/braidpool/);
  await expect(page.locator("h1")).toHaveText("Braidpool");
});

test("compare follows you across pages and can be shared", async ({ page, browser }) => {
  await page.goto("/");
  await page.click("[data-compare='bdk']");
  await page.goto("/organizations/ldk/");
  await page.click("[data-compare='ldk']");
  await page.goto("/compare/");
  await expect(page.locator("#table thead th a")).toHaveText(["BDK", "LDK"]);
  await page.selectOption("#add", "jam");
  await expect(page).toHaveURL(/orgs=bdk,ldk,jam/);
  const other = await browser.newPage();
  await other.goto(page.url());
  await expect(other.locator("#table thead th a")).toHaveText(["BDK", "LDK", "Jam"]);
  await other.close();
  await page.click("[data-remove='ldk']");
  await expect(page.locator("#table thead th a")).toHaveText(["BDK", "Jam"]);
});

test("compare stops at six orgs", async ({ page }) => {
  await page.goto("/compare/?orgs=bdk,ldk,jam,cove,kern,krux");
  await page.selectOption("#add", "lnd");
  await expect(page.locator("#toast")).toContainText("up to 6");
  await expect(page.locator("#table thead th")).toHaveCount(6);
});

test("the shortlist survives a reload and has its own page", async ({ page }) => {
  await page.goto("/");
  await page.click("[data-save='jam']");
  await page.reload();
  await expect(page.locator(".bar [data-count-of='saved']")).toHaveText("1");
  await page.goto("/shortlist/");
  await expect(page.locator("[data-slot]:not([hidden])")).toHaveCount(1);
});

test("opening a shared shortlist doesn't change yours", async ({ page }) => {
  await page.goto("/shortlist/?orgs=bdk,cove");
  await expect(page.locator("h1")).toHaveText("A shared shortlist");
  await expect(page.locator("[data-slot]:not([hidden])")).toHaveCount(2);
  await expect(page.locator(".nav [data-count-of='saved']")).toHaveText("0");
  await page.click("#save-all");
  await expect(page.locator(".nav [data-count-of='saved']")).toHaveText("2");
});

test("find with AI writes and copies a prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.click("#ai-open");
  await page.check("#ai-experienced");
  await expect(page.locator("#ai-prompt")).toHaveValue(/localhost:4321\/api\/organizations\.json/);
  await page.click("#ai-copy");
  await expect(page.locator("#ai-copy")).toHaveText("Prompt copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("I can already code");
});

test("match me follows the track", async ({ page }) => {
  await page.goto("/match/");
  await expect(page.locator("#res li")).toHaveCount(6);
  await page.click("[data-wish='track'][data-value='designer']");
  await expect(page.locator("#res li").first()).toContainText("design");
});

test("search on another page goes to the results", async ({ page }) => {
  await page.goto("/organizations/bdk/");
  await page.fill("#nav-q", "mining");
  await page.press("#nav-q", "Enter");
  await expect(page).toHaveURL(/\/\?q=mining$/);
  await expect(page.locator("#q")).toHaveValue("mining");
});

test("the theme follows the device until you choose", async ({ page }) => {
  const background = (color: string) => expect(page.locator("body")).toHaveCSS("background-color", color);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/landing/");
  await background("rgb(23, 16, 12)");
  await page.emulateMedia({ colorScheme: "light" });
  await background("rgb(255, 255, 255)");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await background("rgb(23, 16, 12)");
  await page.goto("/organizations/bdk/");
  await background("rgb(23, 16, 12)");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.reload();
  await background("rgb(255, 255, 255)");
});

/** Opens a header link, through the menu on a phone. */
async function visit(page: Page, name: RegExp) {
  const menu = page.locator("[data-menu]");
  if (await menu.isVisible()) await menu.click();
  const link = page.locator(".nav a").filter({ hasText: name });
  if (!(await link.isVisible())) await page.locator(".drop").filter({ has: page.locator("a").filter({ hasText: name }) }).locator("summary").click();
  await link.click();
}

test("header dropdowns open one at a time and close on Escape or a click elsewhere", async ({ page }) => {
  await page.goto("/odds/");
  const menu = page.locator("[data-menu]");
  if (await menu.isVisible()) await menu.click();
  const [works, about] = [page.locator(".drop").first(), page.locator(".drop").last()];
  await works.locator("summary").click();
  await expect(works.getByRole("link", { name: "Timeline" })).toBeVisible();
  await about.locator("summary").click();
  await expect(about.getByRole("link", { name: "Contact" })).toBeVisible();
  await expect(works).not.toHaveAttribute("open");
  await page.keyboard.press("Escape");
  await expect(about).not.toHaveAttribute("open");
  await expect(about.locator("summary")).toBeFocused();
  await works.locator("summary").click();
  await page.locator("footer h3").first().click();
  await expect(works).not.toHaveAttribute("open");
});

test("dropdown links reach a section or a filtered list", async ({ page }) => {
  await page.goto("/getting-started/");
  await visit(page, /^Program Structure/);
  await expect(page).toHaveURL("/getting-started/#rounds");
  await expect(page.locator("#rounds")).toBeInViewport();
  await expect(page.locator(".drop[open]")).toHaveCount(0);
  await visit(page, /^2026 Orgs/);
  await expect(page).toHaveURL("/?summer=2026");
  await expect(page.locator("#count")).toContainText("of 78");
});

test("header links change page without a reload and show where you are", async ({ page }) => {
  await page.goto("/landing/");
  await page.evaluate(() => { (window as unknown as { kept: boolean }).kept = true; });
  for (const [name, path, title] of [
    [/^Organizations/, "/", "Find an organization"], [/^Match me/, "/match/", "Match me with an org"],
    [/^Selection Odds/, "/odds/", /1 in 6/], [/^Timeline/, "/calendar/", "How the 2026 calendar ran"],
    [/^Getting Started/, "/getting-started/", "Getting started"], [/^Compare/, "/compare/", "Compare organizations"], [/^Shortlist/, "/shortlist/", "Your shortlist"],
  ] as const) {
    await visit(page, name);
    await expect(page).toHaveURL(path);
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page.locator(".nav [aria-current]")).toHaveCount(1);
    await expect(page.locator(".nav [aria-current='page']")).toHaveAttribute("href", path);
  }
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
});

test("filters survive leaving the page, Back, Forward and a refresh", async ({ page }) => {
  await page.goto("/");
  await page.fill("#q", "wallet");
  await page.selectOption("#sort", "name");
  await expect(page.locator("#count")).toContainText("of 78");
  const count = await page.locator(visibleCards).count();
  await page.locator(`${visibleCards} .ct a`).first().click();
  await expect(page).toHaveURL(/organizations\/[a-z0-9-]+\/$/);
  await visit(page, /^Selection Odds/);
  await expect(page).toHaveURL("/odds/");
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL("/?q=wallet&sort=name");
  await expect(page.locator(visibleCards)).toHaveCount(count);
  await expect(page.locator("#q")).toHaveValue("wallet");
  await page.goForward();
  await page.goForward();
  await expect(page).toHaveURL("/odds/");
  await expect(page.locator("h1")).toContainText("1 in 6");
  await visit(page, /^Organizations/);
  await expect(page).toHaveURL("/?q=wallet&sort=name");
  await page.reload();
  await expect(page.locator(visibleCards)).toHaveCount(count);
  await expect(page.locator("#sort")).toHaveValue("name");
});

test("page code still runs once after going away and back", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 2; i++) {
    await visit(page, /^Match me/);
    await expect(page.locator("#res li")).toHaveCount(6);
    await visit(page, /^Organizations/);
    await expect(page.locator("#q")).toBeVisible();
  }
  await page.click("[data-save='bdk']");
  await expect(page.locator(".bar [data-count-of='saved']")).toHaveText("1");
  await page.click("#ai-open");
  await expect(page.locator("#ai")).toBeVisible();
  await page.click("#ai-close");
  await openFilters(page);
  await page.click("[data-more='topic']");
  await expect(page.locator("[data-more='topic']")).toHaveAttribute("aria-expanded", "true");
});

test("match me remembers your picks", async ({ page }) => {
  await page.goto("/match/");
  await page.click("[data-wish='track'][data-value='designer']");
  await page.locator("#res a").first().click();
  await expect(page).toHaveURL(/\/organizations\//);
  await visit(page, /^Match me/);
  await expect(page.locator("[data-value='designer']")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("[data-value='designer']")).toHaveAttribute("aria-pressed", "true");
});

test("switching the theme fades, unless reduced motion is on", async ({ page }) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    (window as unknown as { fades: number }).fades = 0;
    document.startViewTransition = (update) => { (window as unknown as { fades: number }).fades++; return start(update); };
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const html = page.locator("html");
  const fades = () => page.evaluate(() => (window as unknown as { fades: number }).fades);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/landing/");
  await page.locator(".theme").click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await fades()).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".theme").click();
  await expect(html).toHaveAttribute("data-theme", "light");
  expect(await fades()).toBe(1);
  expect(errors).toEqual([]);
});

test("arrows move through the summers with a mouse", async ({ page, isMobile }) => {
  await page.goto("/landing/");
  const older = page.locator("[data-turn='1']"), newer = page.locator("[data-turn='-1']");
  if (isMobile) return expect(older).toBeHidden();
  await expect(newer).toBeHidden();
  const oldest = page.locator(".block").last();
  for (let i = 0; i < 8 && await older.isVisible(); i++) {
    const before = await page.locator("#chain").evaluate((el) => el.scrollLeft);
    await older.click();
    await expect.poll(() => page.locator("#chain").evaluate((el) => el.scrollLeft)).toBeGreaterThan(before + 100);
    await page.waitForTimeout(500);
  }
  await expect(older).toBeHidden();
  await expect(oldest).toBeInViewport({ ratio: 0.9 });
  await newer.click();
  await expect(older).toBeVisible();
});

test("Star opens GitHub in a new tab", async ({ page, context }) => {
  await context.route("https://github.com/**", (route) => route.fulfill({ body: "GitHub" }));
  await page.goto("/");
  const menu = page.locator("[data-menu]");
  if (await menu.isVisible()) await menu.click();
  const [tab] = await Promise.all([context.waitForEvent("page"), page.locator(".star").click()]);
  await expect(tab).toHaveURL(/^https:\/\/github\.com\/Aarohii2004\/Sob-Organizations/);
  await expect(page).toHaveURL("/");
});

test("the header shows the star count and asks GitHub once", async ({ page }) => {
  let asked = 0;
  await page.route("https://api.github.com/**", (route) => { asked++; return route.fulfill({ json: { stargazers_count: 1234 } }); });
  await page.goto("/");
  await expect(page.locator("[data-stars]")).toHaveText("1,234");
  await visit(page, /^Match me/);
  await expect(page).toHaveURL("/match/");
  await expect(page.locator("[data-stars]")).toHaveText("1,234");
  await page.reload();
  await expect(page.locator("[data-stars]")).toHaveText("1,234");
  expect(asked).toBe(1);
});

test("the star button still works when GitHub doesn't answer", async ({ page }) => {
  await page.route("https://api.github.com/**", (route) => route.fulfill({ status: 403, json: {} }));
  await page.goto("/");
  await expect(page.locator("[data-stars]")).toHaveText("★");
  await expect(page.locator(".star")).toHaveAttribute("href", /Sob-Organizations/);
});

test("the filters scroll on their own and stay in view", async ({ page, isMobile }) => {
  test.skip(isMobile, "The filters fold away on a phone.");
  await page.goto("/");
  const fil = page.locator("#fil");
  const panel = () => fil.evaluate((el) => ({ top: Math.round(el.getBoundingClientRect().top), bottom: Math.round(el.getBoundingClientRect().bottom), scrolled: el.scrollTop, end: el.scrollHeight - el.clientHeight }));
  expect((await panel()).bottom).toBeLessThanOrEqual(900);
  await fil.hover();
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 600);
  await expect.poll(async () => { const { scrolled, end } = await panel(); return end - scrolled; }).toBeLessThan(3);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator("[data-more='topic']")).toBeInViewport();
  const before = (await panel()).scrolled;
  await page.locator("#grid").hover({ position: { x: 100, y: 100 } });
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await expect.poll(async () => (await panel()).top).toBe(0);
  expect((await panel()).bottom).toBeLessThanOrEqual(900);
  expect((await panel()).scrolled).toBeLessThanOrEqual(before);
  await page.locator("[data-group='area'][data-value='mining']").click();
  await expect(page.locator(visibleCards)).toHaveCount(5);
  await expect(page.locator(visibleCards).first()).toBeInViewport();
  await expect(page.locator("#count")).toBeInViewport();
});

test("the theme stays when you change page", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/landing/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await visit(page, /^Timeline/);
  await expect(page).toHaveURL("/calendar/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
});

for (const [from, to] of [
  ["/#explore", "/#explore"], ["/#match", "/match/"], ["/#odds", "/odds/"], ["/#timeline", "/calendar/"],
  ["/organizations/", "/"], ["/organizations/?stack=Rust&summer=2026", "/?stack=Rust&summer=2026"],
]) {
  test(`the old link ${from} still works`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  });
}

test("the header fits on one line at desktop and tablet widths", async ({ page }) => {
  for (const width of [820, 1240, 1241, 1280, 1380, 1381, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/organizations/bdk/");
    const middle = (selector: string) => page.locator(selector).evaluate((el) => { const box = el.getBoundingClientRect(); return Math.round(box.top + box.height / 2); });
    expect(Math.abs((await middle(".brand")) - (await middle(".theme"))), `${width}px`).toBeLessThan(6);
    if (width > 1240) expect(Math.abs((await middle(".brand")) - (await middle(".star"))), `star at ${width}px`).toBeLessThan(6);
    // The search box shows its whole placeholder.
    expect(await page.locator("#nav-q").evaluate((el) => el.clientWidth), `${width}px`).toBeGreaterThan(112);
  }
});

test("the list uses the whole window on a wide screen", async ({ page }) => {
  for (const [width, columns] of [[1366, 3], [1850, 4]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const cards = await page.locator(visibleCards).evaluateAll((all) => all.map((card) => { const box = card.getBoundingClientRect(); return { top: Math.round(box.top), right: Math.round(box.right) }; }));
    const row = cards.filter((card) => card.top === cards[0].top);
    expect(row, `${width}px`).toHaveLength(columns);
    const left = await page.locator("#q").evaluate((el) => Math.round(el.getBoundingClientRect().left));
    expect(left).toBeLessThan(45);
    expect(await page.evaluate(() => document.documentElement.clientWidth) - row.at(-1)!.right).toBeLessThan(45);
  }
});

test("load more opens the rest, and Back returns to the same spot", async ({ page }) => {
  await page.goto("/");
  const load = page.locator("#load"), cards = page.locator(visibleCards);
  await expect(cards).toHaveCount(24);
  await expect(load).toHaveText("Load more (54 remaining)");
  await load.click();
  await expect(cards).toHaveCount(48);
  await expect(load).toHaveText("Load more (30 remaining)");
  await expect(cards.nth(24).locator(".ct a")).toBeFocused();
  const card = cards.nth(40).locator(".ct a");
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(1000);
  await card.click();
  await expect(page).toHaveURL(/organizations\/[a-z0-9-]+\/$/);
  await page.goBack();
  await expect(cards).toHaveCount(48);
  await expect.poll(() => page.evaluate((y) => Math.abs(scrollY - y), before)).toBeLessThan(60);
  await load.click();
  await load.click();
  await expect(cards).toHaveCount(78);
  await expect(load).toBeHidden();
  await page.selectOption("#sort", "name");
  await expect(cards).toHaveCount(24);
  await page.fill("#q", "fuzz");
  await expect(load).toBeHidden();
});

test("cards in a row line up", async ({ page }) => {
  await page.goto("/");
  const rows = await page.locator(visibleCards).evaluateAll((cards) => {
    const seen: Record<number, string[]> = {};
    for (const card of cards) {
      const top = (part: string) => Math.round(card.querySelector(part)!.getBoundingClientRect().top);
      (seen[Math.round(card.getBoundingClientRect().top)] ??= []).push([".yrs", ".wrap", ".cf"].map(top).join());
    }
    return Object.values(seen);
  });
  for (const row of rows) expect(new Set(row).size).toBe(1);
});

test("the countdown runs", async ({ page }) => {
  await page.goto("/landing/");
  await expect(page.locator(".ban .count")).toHaveText(/^\d+d \d\dh \d\dm \d\ds$|official/);
});

test("the API lists every org", async ({ request }) => {
  const orgs = await (await request.get("/api/organizations.json")).json();
  expect(orgs).toHaveLength(78);
  expect(orgs.find((o: { id: string }) => o.id === "bdk").stack).toContain("Rust");
});

for (const path of ["/", "/landing/", "/match/", "/odds/", "/calendar/", "/organizations/seedsigner/", "/compare/?orgs=bdk,ldk,jam", "/shortlist/?orgs=bdk", "/technology/rust/", "/api/", "/about/", "/getting-started/", "/privacy/", "/contact/"]) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("internal links work", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const from of ["/", "/landing/", "/match/", "/odds/", "/calendar/", "/organizations/bdk/", "/technology/rust/", "/about/", "/getting-started/", "/api/"]) {
    await page.goto(from);
    for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!.split(/[?#]/)[0]))) seen.add(href);
  }
  for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
});
