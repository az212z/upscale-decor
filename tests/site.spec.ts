import { test, expect } from "@playwright/test";

test.describe("مجموعة الراقي للديكور", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("RTL Arabic document", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test("hero headline and CTAs render", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("نُحوّل المساحة");
    await expect(page.getByRole("link", { name: "اطلب عرض سعر" }).first()).toBeVisible();
  });

  test("Google rating is cited", async ({ page }) => {
    await expect(page.locator(".trust")).toContainText("4.2");
    await expect(page.locator(".trust")).toContainText("88");
  });

  test("no WhatsApp links anywhere", async ({ page }) => {
    const wa = await page.locator('a[href*="wa.me"], a[href*="whatsapp"]').count();
    expect(wa).toBe(0);
  });

  test("call FAB and maps FAB exist", async ({ page }) => {
    await expect(page.locator('a.fab-call[href="tel:0175226562"]')).toHaveCount(1);
    await expect(page.locator('a.fab-maps[href*="google.com/maps"]')).toHaveCount(1);
  });

  test("full-screen mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeHidden();
    await page.locator("#burger").click();
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(380);
    await page.locator("#menu-close").click();
    await expect(menu).toBeHidden();
  });

  test("all images reference existing files", async ({ page }) => {
    // Verify every content <img> points at a file that loads (HEAD 200),
    // independent of lazy-loading / viewport state. Excludes the lightbox
    // image, which has an empty src until a gallery item is clicked.
    const srcs = await page
      .locator("img:not(#lightbox-img)")
      .evaluateAll((els) => els.map((el) => (el as HTMLImageElement).src));
    expect(srcs.length).toBeGreaterThan(0);
    for (const src of srcs) {
      const res = await page.request.get(src);
      expect(res.status(), src).toBe(200);
    }
  });

  test("quote form validates and submits to localStorage", async ({ page }) => {
    await page.locator("#quote-form button[type=submit]").click();
    await expect(page.locator('.field-error[data-for="f-name"]')).not.toBeEmpty();

    await page.fill("#f-name", "محمد العبدلي");
    await page.fill("#f-phone", "0501234567");
    await page.selectOption("#f-service", "ورق جدران");
    await page.locator("#quote-form button[type=submit]").click();

    await expect(page.locator("#toast")).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem("alraqi_quotes"));
    expect(stored).toContain("ورق جدران");
  });

  test("no horizontal scroll at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
    expect(overflow).toBeFalsy();
  });

  test("gallery lightbox opens", async ({ page }) => {
    await page.locator(".gallery-item").first().click();
    await expect(page.locator("#lightbox")).toBeVisible();
  });
});
