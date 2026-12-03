import { test, expect } from "@playwright/test";

test.describe("Commission Portal E2E", () => {
  test("login page renders Commission Portal branding and demo quick-fill", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Commission Portal" })).toBeVisible();
    await expect(page.getByText("Data Officer (INST-001)")).toBeVisible();
  });

  test("public help page renders Commission HQ contact details", async ({ page }) => {
    await page.goto("/help");
    await expect(page.getByText("Commission HQ Contact Details")).toBeVisible();
    await expect(page.getByText("support@commissionportal.local")).toBeVisible();
  });

  test("authenticated flow across modules when server + DB are running", async ({ page }) => {
    test.skip(!process.env.RUN_LIVE_E2E, "Set RUN_LIVE_E2E=1 with running Docker stack");

    await page.goto("/login");
    await page.getByText("Data Officer (INST-001)").click();
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Service Hub")).toBeVisible();

    await page.goto("/profile/general");
    await expect(page.getByText("Meridian University")).toBeVisible();

    await page.goto("/data-submission");
    await expect(page.getByText("1. Teaching Staff by Domain")).toBeVisible();

    await page.goto("/accreditation/programme/status");
    await expect(page.getByText("1. Completeness [20%]")).toBeVisible();

    await page.goto("/quality-audit/institution/sar/new");
    await expect(page.getByText("17 Quality Criteria")).toBeVisible();
  });
});
