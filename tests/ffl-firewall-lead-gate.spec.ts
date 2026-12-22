import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 800 } });

const PAGE_PATH = "/ffl-firewall";
const TERMS_PATH = "/ffl-firewall/terms";
const HOME = "https://www.fflfirewall.com/";
const PRICING = "https://www.fflfirewall.com/#pricing";
const FEATURES = "https://www.fflfirewall.com/#features";
const THREAT = "https://www.fflfirewall.com/threat-desk";
const SETUP = "https://www.fflfirewall.com/setup";
const TERMS = "https://www.fflfirewall.com/terms";

test.describe("FFL Firewall CA bridge", () => {
  test("sends product traffic to FFLFirewall.com and has no download or buy controls", async ({ page }) => {
    await page.goto(PAGE_PATH);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page).toHaveTitle("FFL Firewall for WooCommerce FFL dealers | Coriolis");
    await expect(page.getByRole("heading", { level: 1, name: "FFL Firewall for WooCommerce FFL dealers" })).toBeVisible();
    await expect(page.locator("[data-fflf-dl-gate], [data-fflfw-ea-gate], [data-download], [data-buy], [data-fflf-dl-buy]")).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Buy a license" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Get FFL Firewall" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "See FFL Firewall" }).first()).toHaveAttribute("href", HOME);
    await expect(page.getByRole("link", { name: "See pricing" }).first()).toHaveAttribute("href", PRICING);
    await expect(page.getByRole("link", { name: "See the full feature breakdown on FFLFirewall.com" })).toHaveAttribute("href", FEATURES);
    await expect(page.getByRole("link", { name: "FFL Threat Desk" })).toHaveAttribute("href", THREAT);
    await expect(page.getByRole("link", { name: "Read the setup guide" })).toHaveAttribute("href", SETUP);
    await expect(page.getByRole("link", { name: "Read the FFL Firewall terms" })).toHaveAttribute("href", TERMS);
  });

  test("terms page is published and is not noindex", async ({ page }) => {
    await page.goto(TERMS_PATH);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page).toHaveTitle("FFL Firewall terms | Coriolis, LLC");
    await expect(page.getByRole("heading", { name: "FFL Firewall terms", exact: true })).toBeVisible();
    await expect(page.getByText("Effective the day FFL Firewall billing launches.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Who provides FFL Firewall" })).toBeVisible();
  });
});