import { test, expect } from "@playwright/test";

test.use({ actionTimeout: 20000 });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => {
    const c = document.querySelector("canvas");
    return !!c && (c as HTMLCanvasElement).width > 0;
  }, { timeout: 25000 });
});

test("renders title, canvas and controls", async ({ page }) => {
  await expect(page).toHaveTitle(/MONSOON SHRINE/);
  await expect(page.getByRole("heading", { name: "MONSOON SHRINE" })).toBeVisible();
  await expect(page.getByText("An imagined architectural sanctuary in the Western Ghats.")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible();
});

test("camera preset buttons switch", async ({ page }) => {
  const front = page.getByRole("button", { name: "Front entrance" });
  await front.click();
  await expect(front).toHaveAttribute("aria-pressed", "true", { timeout: 10000 });
  const overview = page.getByRole("button", { name: "Overview" });
  await overview.click();
  await expect(overview).toHaveAttribute("aria-pressed", "true", { timeout: 10000 });
});

test("reset view returns to overview", async ({ page }) => {
  await page.getByRole("button", { name: "Front entrance" }).click();
  await page.getByRole("button", { name: "Reset view" }).click();
  await expect(page.getByRole("button", { name: "Overview" })).toHaveAttribute("aria-pressed", "true", { timeout: 10000 });
});

test("no horizontal overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  await page.waitForFunction(() => !!document.querySelector("canvas"), { timeout: 25000 });
  const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  expect(sw).toBeLessThanOrEqual(iw + 1);
});
