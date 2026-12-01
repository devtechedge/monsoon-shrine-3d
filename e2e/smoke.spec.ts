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
  await front.click({ force: true });
  await expect(front).toHaveAttribute("aria-pressed", "true");
  const overview = page.getByRole("button", { name: "Overview" });
  await overview.click({ force: true });
  await expect(overview).toHaveAttribute("aria-pressed", "true");
});

test("environment toggles are functional", async ({ page }) => {
  const rain = page.getByRole("checkbox", { name: "Animated rainfall" });
  await rain.check({ force: true });
  await expect(rain).toBeChecked();
  const lanterns = page.getByRole("checkbox", { name: "Temple lantern lighting" });
  await lanterns.uncheck({ force: true });
  await expect(lanterns).not.toBeChecked();
  const dusk = page.getByRole("button", { name: "Dusk" });
  await dusk.click({ force: true });
  await expect(dusk).toHaveAttribute("aria-pressed", "true");
});

test("hotspot opens concise description and closes", async ({ page }) => {
  const hotspot = page.getByRole("button", { name: "Ornamental Sanctum Doors" });
  await hotspot.click({ force: true });
  await expect(page.getByText(/carved double wooden doors/i)).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click({ force: true });
  await expect(page.getByText(/carved double wooden doors/i)).toHaveCount(0);
});

test("no horizontal overflow at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  await page.waitForFunction(() => !!document.querySelector("canvas"), { timeout: 25000 });
  const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  expect(sw).toBeLessThanOrEqual(iw + 1);
});
