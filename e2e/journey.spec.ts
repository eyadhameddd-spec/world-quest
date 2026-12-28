import { expect, test, type Page } from "@playwright/test";

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

const xpOnDashboard = async (page: Page) => {
  await page.goto("/dashboard");
  return page.getByText("Total XP").locator("..").innerText();
};

async function finishRound(page: Page) {
  for (let i = 0; i < 10; i++) {
    await page.getByTestId("option").first().click();
    await expect(page.getByTestId("option").first()).toBeDisabled();
    await page.getByRole("button", { name: /Next question|See results/ }).click();
  }
  await expect(page).toHaveURL(/results/);
}

test("guest plays a round; XP is saved once and survives reloads", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start Playing" }).first().click();
  await page.getByTestId("play-flags").click();
  await finishRound(page);
  await expect(page.getByRole("heading", { name: "Round complete" })).toBeVisible();
  const before = await xpOnDashboard(page);
  await page.goto("/games/results");
  await page.reload();
  expect(await xpOnDashboard(page)).toBe(before);
});

test("an interrupted round resumes on the same question", async ({ page }) => {
  await page.goto("/games/play?mode=capitals&difficulty=easy");
  await page.getByTestId("option").first().click();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText("Question 2 of 10")).toBeVisible();
  const prompt = await page.getByRole("heading", { level: 1 }).innerText();
  await page.reload();
  await expect(page.getByText("Question 2 of 10")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(prompt);
});

for (const mode of ["shapes", "trivia"]) {
  test(`${mode} can be played to the results screen`, async ({ page }) => {
    await page.goto(`/games/play?mode=${mode}&difficulty=medium`);
    await finishRound(page);
  });
}

test("World Rush ends by itself after 60 seconds", async ({ page }) => {
  await page.clock.install();
  await page.goto("/games/play?mode=rush&difficulty=easy");
  await page.getByTestId("option").first().click();
  await page.clock.runFor(61_000);
  await expect(page).toHaveURL(/results/);
});

test("Arabic switches direction and keeps progress; search and mark-as-learned work", async ({ page }) => {
  await page.goto("/countries");
  await page.getByRole("searchbox").fill("egy");
  await page.getByRole("link", { name: /Egypt/ }).click();
  await page.getByRole("button", { name: "Mark as learned" }).click();
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "مصر" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /محفوظة/ })).toBeVisible();
});

const ROUTES = ["/", "/dashboard", "/explore", "/continents", "/continents/africa", "/continents/antarctica", "/countries", "/countries/ps", "/games", "/achievements", "/leaderboard", "/profile", "/settings", "/auth"];

for (const [name, width, height] of [["mobile", 360, 740], ["tablet", 768, 1024], ["desktop", 1440, 900]] as const) {
  test(`every page renders without horizontal overflow on ${name}, in both languages`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const locale of ["en", "ar"]) {
      await page.goto("/");
      await page.evaluate((l) => localStorage.setItem("wq:locale", JSON.stringify(l)), locale);
      for (const route of ROUTES) {
        const res = await page.goto(route);
        expect(res!.status(), route).toBe(200);
        await expect(page.locator("main [aria-busy]")).toHaveCount(0);
        const overflow = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth);
        expect(overflow, `${locale} ${route}`).toBeLessThanOrEqual(0);
      }
    }
  });
}

test("navigation links work and clicking the map opens a continent", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dashboard");
  for (const [link, url] of [["Explore", "/explore"], ["Play", "/games"], ["Countries", "/countries"], ["Achievements", "/achievements"], ["Leaderboard", "/leaderboard"], ["Profile", "/profile"], ["Settings", "/settings"]]) {
    await page.locator("header nav").getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(url);
  }
  await page.goto("/explore");
  await page.locator('[data-continent="africa"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/continents/africa");
});
