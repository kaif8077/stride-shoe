import { test, expect } from "@playwright/test";

for (const width of [320, 360, 480, 768, 1024, 1440]) {
  test(`shopping flow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    async function checkLayout(screen) {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: `docs/screenshots/responsive-${width}-${screen}.png`,
        fullPage: true,
        animations: "disabled",
      });
    }

    await page.goto("/#/shop");
    await expect(page.locator(".product-card")).toHaveCount(12);
    await checkLayout("shop");

    if (width <= 760) {
      await page.getByRole("button", { name: "Menu" }).click();
      await page
        .locator("#main-navigation")
        .getByRole("link", { name: "Lifestyle" })
        .click();
      await expect(page.locator(".product-card")).toHaveCount(4);
      await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
        "aria-expanded",
        "false",
      );
      await page
        .getByRole("button", { name: "Clear filters", exact: true })
        .click();
    }

    await page
      .getByRole("combobox", { name: "Sort products" })
      .selectOption("low");
    await expect(page.locator(".product-card").first()).toContainText(
      "Cocoa Suede",
    );
    await page
      .getByRole("textbox", { name: "Search sneakers" })
      .fill("not-found");
    await expect(page.getByText("Nothing in this lane.")).toBeVisible();
    await page
      .locator(".empty")
      .getByRole("button", { name: "Clear filters" })
      .click();

    const product = page
      .locator(".product-card")
      .filter({ hasText: "Sage Runner" });
    await product.getByRole("button", { name: "Add to bag" }).click();
    const dialog = page.getByRole("dialog", { name: "Find your size" });
    await expect(
      dialog.getByRole("button", { name: "Add to bag" }),
    ).toBeDisabled();
    await dialog.getByRole("button", { name: "Size guide" }).click();
    await expect(dialog.getByRole("table")).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    await dialog.getByRole("button", { name: "8", exact: true }).click();
    await dialog.getByRole("button", { name: "Add to bag" }).click();
    await page.getByRole("link", { name: "Shopping bag, 1 items" }).click();
    await page.reload();
    await expect(page.locator(".cart-item")).toHaveCount(1);
    await page
      .getByRole("combobox", { name: "Size for Sage Runner" })
      .selectOption("9");
    await page
      .getByRole("button", { name: "Increase quantity of Sage Runner" })
      .click();
    await expect(
      page.getByRole("link", { name: "Shopping bag, 2 items" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Decrease quantity of Sage Runner" })
      .click();
    await checkLayout("bag");

    await page.getByRole("button", { name: "View coupons" }).click();
    await checkLayout("coupons");
    await page.getByLabel("Have a coupon code?").fill("FAKE");
    await page
      .locator(".coupon-entry")
      .getByRole("button", { name: "Apply" })
      .click();
    await expect(page.getByRole("alert")).toContainText("not recognised");
    await page
      .locator(".coupon-card")
      .filter({ hasText: "STRIDE15" })
      .getByRole("button", { name: "Apply" })
      .click();
    await expect(page.locator(".total-row")).toContainText("₹2,199");
    await page.getByRole("button", { name: /^Checkout/ }).click();
    const pay = page.locator(
      width <= 760 ? ".mobile-paybar > .button" : ".desktop-pay",
    );
    await expect(pay).toBeDisabled();
    await expect(
      page.getByRole("complementary", { name: "Order summary" }),
    ).toBeVisible();

    await page.getByRole("radio", { name: "Debit / credit card" }).check();
    await page.getByRole("button", { name: "Use demo card" }).click();
    await expect(pay).toBeEnabled();
    await page.getByRole("radio", { name: "Net banking" }).check();
    await page.getByRole("button", { name: "HDFC Bank", exact: true }).click();
    await expect(pay).toBeEnabled();
    await page.getByRole("radio", { name: "UPI", exact: false }).check();
    await page.getByLabel("UPI ID", { exact: true }).fill("fail@upi");
    await pay.click();
    await expect(page.getByRole("alert")).toContainText(
      "simulated payment failed",
    );
    await page.getByRole("button", { name: "Use demo UPI ID" }).click();
    await checkLayout("checkout");
    await pay.click();
    await expect(
      page.getByText("Thanks for shopping with STRIDE.", { exact: false }),
    ).toBeVisible();
    await checkLayout("success");
    await page.getByRole("button", { name: "Continue shopping" }).click();
    await expect(
      page.getByRole("link", { name: "Shopping bag, 0 items" }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });
}
