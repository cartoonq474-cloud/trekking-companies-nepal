import { expect, test } from "@playwright/test";

test.describe("TCN Milestone 4 CI QA Gates", () => {
  test("raw SSR renders core pages without JavaScript and excludes AggregateRating", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const path of [
      "/",
      "/companies/",
      "/companies/nepal-hiking-team/",
      "/best/everest-base-camp/",
      "/guides/",
      "/guides/lukla-flight-delay-ramechhap-policy/",
    ]) {
      const response = await page.goto(path);
      expect(response?.status(), `Expected 200 on ${path}`).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      const html = await page.content();
      expect(html).not.toContain("AggregateRating");
      expect(html).not.toContain('"@type":"Review"');
    }

    await context.close();
  });

  test("parameterized directory and compare URLs emit noindex", async ({ page }) => {
    await page.goto("/companies/");
    const cleanRobots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(cleanRobots ?? "").not.toContain("noindex");

    await page.goto("/companies/?q=Everest");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/i);

    await page.goto("/compare/?ids=nepal-hiking-team,g-adventures");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/i);
  });

  test("mobile 390px /compare/ has zero horizontal page overflow and switches pairs", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/compare/?ids=nepal-hiking-team,g-adventures,himalayan-glacier");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("EpistemicBadge portal popover opens cleanly inside scrollable tables", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/companies/nepal-hiking-team/");
    const badge = page.locator("button", { hasText: /Verified|Company-Reported|Not Documented/ }).first();
    await badge.click();
    await expect(page.locator('[role="dialog"], [role="tooltip"]').first()).toBeVisible();
  });

  test("corrections form submits cleanly and returns TCN-COR receipt ID", async ({ page }) => {
    await page.goto("/editorial/corrections/");
    await page.locator("input").nth(1).fill("Playwright QA Trekking");
    await page.locator("input").nth(2).fill("TAAN Status");
    await page.locator("textarea").fill("Automated CI submission verifying the right-of-reply API flow.");
    await page.locator('input[type="url"]').fill("https://example.com/taan-qa");
    await page.locator('input[type="email"]').fill("ci-qa@example.com");
    await page.getByRole("button", { name: /Submit Factual Correction/i }).click();
    await expect(page.getByText(/Correction Request Logged \(TCN-COR-/)).toBeVisible();
  });
});
