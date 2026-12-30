import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => { throw error; });
  // Logos come from GitHub. Tests shouldn't depend on it.
  await page.route("https://github.com/**", (route) => route.abort());
});

const visibleCards = ".card:not([hidden])";
const openFilters = (page: import("@playwright/test").Page) =>
  page.evaluate(() => { document.querySelector<HTMLDetailsElement>("#fil")!.open = true; });

test("search narrows the list and the link can be shared", async ({ page }) => {
  await page.goto("/");
  await page.fill("#q", "fuzz");
  await expect(page.locator("#count")).toContainText("of 79");
  const count = await page.locator(visibleCards).count();
  expect(count).toBeGreaterThan(0);
  await expect(page).toHaveURL(/q=fuzz/);
  await page.reload();
  await expect(page.locator(visibleCards)).toHaveCount(count);
  await page.click("#clear");
  await expect(page.locator(visibleCards)).toHaveCount(79);
});

test("a block heading filters by summer", async ({ page }) => {
  await page.goto("/");
  await page.locator(".bh[data-value='2024']").click();
  await expect(page.locator(visibleCards)).toHaveCount(27);
  await expect(page.locator(".bh[data-value='2024']")).toHaveAttribute("aria-pressed", "true");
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
  await page.goto("/");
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
  await page.goto("/");
  await expect(page.locator("#res li")).toHaveCount(6);
  await page.click("[data-wish='track'][data-value='designer']");
  await expect(page.locator("#res li").first()).toContainText("design");
});

test("search on another page goes to the results", async ({ page }) => {
  await page.goto("/organizations/bdk/");
  await page.fill("#nav-q", "mining");
  await page.press("#nav-q", "Enter");
  await expect(page).toHaveURL(/\?q=mining#explore/);
  await expect(page.locator("#q")).toHaveValue("mining");
});

test("the theme follows the device until you choose", async ({ page }) => {
  const background = (color: string) => expect(page.locator("body")).toHaveCSS("background-color", color);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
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

test("the countdown runs", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".ban .count")).toHaveText(/^\d+d \d\dh \d\dm \d\ds$|official/);
});

test("the API lists every org", async ({ request }) => {
  const orgs = await (await request.get("/api/organizations.json")).json();
  expect(orgs).toHaveLength(79);
  expect(orgs.find((o: { id: string }) => o.id === "bdk").stack).toContain("Rust");
});

for (const path of ["/", "/organizations/seedsigner/", "/organizations/mostro/", "/compare/?orgs=bdk,ldk,jam", "/shortlist/?orgs=bdk", "/technology/rust/", "/api/", "/about/", "/getting-started/", "/privacy/", "/contact/"]) {
  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("internal links work", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const from of ["/", "/organizations/bdk/", "/technology/rust/", "/about/", "/getting-started/", "/api/"]) {
    await page.goto(from);
    for (const href of await page.locator("a[href^='/']").evaluateAll((links) => links.map((a) => a.getAttribute("href")!.split(/[?#]/)[0]))) seen.add(href);
  }
  for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
});
