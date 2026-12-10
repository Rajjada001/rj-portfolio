import { expect, test } from "@playwright/test";

test.describe("shell & contact reachability", () => {
  test("a contact action is visible at top, middle and bottom", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Email me about a role" })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
    if ((page.viewportSize()?.width ?? 0) >= 1024) {
      await expect(page.getByRole("link", { name: "Email me", exact: true })).toBeVisible();
    } else {
      // phones reach email through the menu
      await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
      await expect(page.locator("#mobile-menu a[href^='mailto:']")).toHaveCount(1);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator("#contact a[href^='mailto:']").first()).toBeVisible();
  });

  test("section anchors exist and nav points at them", async ({ page }) => {
    await page.goto("/");
    for (const id of ["top", "experience", "work", "skills", "contact"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    const hrefs = await page.locator("#site-nav nav[aria-label=Sections] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(["#experience", "#work", "#skills", "#contact"]);
  });

  test("never shows the phone number, a résumé PDF or repo links", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/\(720\)|850-9069/);
    const hrefs = await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.some((h) => h.endsWith(".pdf"))).toBe(false);
    expect(hrefs.filter((h) => h.includes("github.com"))).toEqual(hrefs.filter((h) => h === "https://github.com/Rajjada001"));
    expect(hrefs).toContain("https://platewiz.app");
    expect(hrefs).toContain("https://www.linkedin.com/in/nagaraju-jada-897819195/");
  });

  test("hero headline is in the static HTML, and the hero portrait loads", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toMatch(/More than just/);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/More than just\s*making it work\./i);
    // desktops get the cut-out portrait; narrow screens get none (and download none)
    const img = page.locator("#top img");
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 1)).toBe(wide);
    if (wide) expect(await img.evaluate((el: HTMLImageElement) => el.currentSrc)).toMatch(/nagaraju-cut-(600|940)\.(avif|webp)$/);
  });

  test("every logo and picture on the page is credited in the footer", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    for (const t of ["Irma 2017-09-10 GOES-16", "Salmon Poke Bowl"]) await expect(footer).toContainText(t);
  });
});

test.describe("sections", () => {
  test("experience names each role, with company names as text", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#experience h3")).toHaveText(["Citi: Back End Developer", "The Home Depot: Senior Software Developer", "Vonic Edtech: Web Developer"]);
    await expect(page.locator("#experience img")).toHaveCount(0);
  });

  test("experience figures are in the HTML at their final values", async ({ request }) => {
    const html = await (await request.get("/")).text();
    for (const v of ["5M+", "10,000+", "−30%", "−20%"]) expect(html.replace(/<!-- -->/g, "")).toContain(v);
  });

  test("skills board lists every group", async ({ page }) => {
    await page.goto("/");
    const skills = page.locator("#skills");
    await skills.scrollIntoViewIfNeeded();
    await expect(skills.locator("h3")).toHaveText(["Backend", "Streaming & data", "Security", "Delivery", "Testing", "Front end"]);
    await expect(skills).toContainText("Spring WebFlux");
  });

  test("StormWatch: tapping a pin shows its alert", async ({ page }) => {
    await page.goto("/");
    const pin = page.getByRole("button", { name: "Hurricane Warning, Tampa Bay" });
    // the demo mounts as its frame nears the screen; a jump made while the scroll scenes are still
    // setting up can be moved by the experience pin's spacer, so keep scrolling until it is there
    await expect(async () => {
      await page.locator("#stormwatch-h").scrollIntoViewIfNeeded();
      await expect(pin).toBeAttached({ timeout: 1500 });
    }).toPass({ timeout: 15000 });
    await pin.scrollIntoViewIfNeeded();
    await pin.click();
    await expect(page.getByText("Simulated alert · Tampa Bay")).toBeVisible();
  });

  test("PlateWiz: the scan finds ingredients", async ({ page }) => {
    await page.goto("/");
    const bowl = page.locator("img[src='/assets/salmon-poke-bowl.webp']");
    await expect(async () => {
      await page.locator("#platewiz-h").scrollIntoViewIfNeeded();
      await expect(bowl).toBeAttached({ timeout: 1500 });
    }).toPass({ timeout: 15000 });
    await bowl.scrollIntoViewIfNeeded();
    await expect(page.getByText("Salmon", { exact: true })).toBeVisible({ timeout: 6000 });
  });

  test("CDC: replaying offsets writes no duplicates (when WebGL is available)", async ({ page }) => {
    await page.goto("/");
    await page.locator("#cdc-h").scrollIntoViewIfNeeded();
    await page.mouse.move(200, 200);
    const replay = page.getByRole("button", { name: "Replay offsets" });
    const has = await replay.waitFor({ timeout: 8000 }).then(() => true, () => false);
    test.skip(!has, "no WebGL in this browser: static fallback shown");
    await replay.click();
    await expect(page.getByText("0 duplicate rows written", { exact: false })).toBeVisible();
  });
});

test.describe("reduced motion & keyboard", () => {
  test.use({ reducedMotion: "reduce" });

  test("all headings visible and counters at final values with reduced motion", async ({ page }) => {
    await page.goto("/");
    for (const h of await page.locator("h1, h2").all()) {
      await h.scrollIntoViewIfNeeded();
      await expect(h).toBeVisible();
    }
    await expect(page.locator("#experience")).toContainText("5M+");
    await expect(page.locator("#experience")).toContainText("10,000+");
  });

  test("no WebGL canvas is mounted with reduced motion", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(300, 300);
    await page.waitForTimeout(4000);
    for (const sel of ["#top", "#work"]) await page.locator(sel).scrollIntoViewIfNeeded();
    // WebGL layers fade in only once mounted; with reduced motion they never are.
    const shown = await page.locator("canvas.transition-opacity.opacity-100").count();
    expect(shown).toBe(0);
  });

  test("keyboard reaches the primary controls", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("load");
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      const label = await page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText?.trim() || document.activeElement?.getAttribute("aria-label") || "");
      seen.add(label);
    }
    const all = [...seen].join("|");
    expect(all).toContain("Email me about a role");
    expect(all).toContain("Hurricane Warning, Tampa Bay");
  });

  test("mobile menu: opens, traps focus, closes on Escape, links scroll to their section", async ({ page }) => {
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    if (wide) {
      // desktops keep the inline navigation; the menu icon must not show
      await page.goto("/");
      await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
      await expect(page.locator("#site-nav nav[aria-label=Sections]")).toBeVisible();
      return;
    }
    await page.goto("/");
    await page.waitForLoadState("load");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    await expect(open).toHaveAttribute("aria-expanded", "true");
    const menu = page.locator("#mobile-menu");
    await expect(menu.getByRole("link", { name: "Experience" })).toBeFocused();
    for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("#mobile-menu"))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(open).toBeFocused();
    await open.click();
    await menu.getByRole("link", { name: "Skills" }).click();
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById("skills")!.getBoundingClientRect().top - 88)), { timeout: 5000 }).toBeLessThan(4);
  });
});
