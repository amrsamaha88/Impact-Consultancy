import { test, expect } from "@playwright/test";

/// The core user journey (spec §44): register -> choose interests ->
/// receive personalized intelligence -> open story -> view sources ->
/// ask AI a question -> create watchlist item -> create an alert.
/// Requires the dev server running against a seeded database — see
/// tests/README.md.
test("register, onboard, browse, ask, and watch", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  // 1. Register
  await page.goto("/register");
  await page.fill("#name", "E2E Test User");
  await page.fill("#email", email);
  await page.fill("#password", "Sup3rSecret!");
  await page.click('button[type=submit]');
  await page.waitForURL("**/onboarding");

  // 2. Choose interests during onboarding
  await page.selectOption("#countryId", { label: "Egypt" });
  await page.selectOption("#industryId", { label: "Banking" });
  // pick a couple of sector interests if present
  const industryCheckboxes = page.locator('input[name="interestIndustryIds"]');
  const industryCount = await industryCheckboxes.count();
  if (industryCount > 0) await industryCheckboxes.first().check();
  await page.click('button[type=submit]');
  await page.waitForURL("**/dashboard");

  // 3. Receive personalized intelligence on the dashboard
  await expect(page.getByText("Top developments for you")).toBeVisible();

  // 4. Open a story and view its sources
  await page.goto("/dashboard/egypt");
  const firstStoryLink = page.locator('a[href^="/dashboard/story/"]').first();
  await expect(firstStoryLink).toBeVisible();
  await firstStoryLink.click();
  await page.waitForURL(/\/dashboard\/story\//);
  await expect(page.getByText(/^Sources/)).toBeVisible();
  await expect(page.locator('a[href^="https://example.org"]').first()).toBeVisible();

  // 5. Ask Impact AI a question
  await page.goto("/dashboard/ask");
  await page.fill('textarea[placeholder*="Ask Impact AI"]', "What happened in Egypt today?");
  await page.getByRole("button", { name: "Send question" }).click();
  // The mock provider (no ANTHROPIC_API_KEY in this environment) still
  // streams a real, clearly-labeled response — confirms the full
  // retrieval/streaming/persistence path works end to end.
  await expect(page.getByText(/no Claude API key|Sources/i).first()).toBeVisible({
    timeout: 15_000,
  });

  // 6. Add a company to the watchlist
  await page.goto("/dashboard/companies");
  const firstCompanyLink = page.locator('a[href^="/dashboard/companies/"]').first();
  await firstCompanyLink.click();
  await page.waitForURL(/\/dashboard\/companies\//);
  await page.getByRole("button", { name: /add to watchlist/i }).click();
  await expect(page.getByRole("button", { name: /^watching$/i })).toBeVisible();

  await page.goto("/dashboard/watchlist");
  await expect(page.getByText(/COMPANY/i).first()).toBeVisible();

  // 7. Create an alert rule
  await page.fill('#label', "Egypt LNG developments");
  await page.fill('#keyword', "LNG");
  await page.getByRole("button", { name: /create alert/i }).click();
  await expect(page.getByText("Egypt LNG developments")).toBeVisible();
});
