import { expect, type Page, test } from "@playwright/test";

test("home renders h1 Hung Nguyen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveAccessibleName("Hung Nguyen");
  await expect(page.locator("h1")).toBeVisible();
});

test("hero slider via keyboard updates readout and aria-valuetext", async ({
  page,
}) => {
  await page.goto("/");
  const slider = page.locator("#hero-year");
  await slider.focus();
  await slider.press("Home");
  const before = await slider.getAttribute("aria-valuetext");
  for (let i = 0; i < 50; i++) await slider.press("ArrowRight");
  const after = await slider.getAttribute("aria-valuetext");
  expect(after).not.toBe(before);
  expect(after).toMatch(/^\d{4}/);
  const readout = page.getByRole("button", { name: /Readout/ });
  await expect(readout).toContainText(/\d{4}/);
  await expect(readout).toContainText("Open in the log");
});

test("clicking readout expands that log row", async ({ page }) => {
  await page.goto("/");
  const slider = page.locator("#hero-year");
  await slider.focus();
  for (let i = 0; i < 40; i++) await slider.press("ArrowRight");
  const readout = page.getByRole("button", { name: /Readout/ });
  await expect(readout).toBeVisible();
  const openIds = () =>
    page
      .locator('li[data-open="true"]')
      .evaluateAll((els) => els.map((e) => e.id));
  const before = await openIds();
  await readout.click();
  await expect
    .poll(async () => (await openIds()).length)
    .toBeGreaterThan(before.length);
  const added = (await openIds()).filter((id) => !before.includes(id));
  expect(added).toHaveLength(1);
  const row = page.locator(`#${added[0]}`);
  await expect(row.locator("button[data-row]")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("OPEN AN ISSUE focuses the name input", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Open an issue" }).click();
  await expect(page.locator("#contact-name")).toBeFocused();
});

test("PULL REQUESTS anchor reaches #pull-requests", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Pull requests", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/#pull-requests$/);
  await expect(page.locator("#pull-requests")).toBeInViewport();
});

test("/#plain shows the Time Machine view", async ({ page }) => {
  await page.goto("/#plain");
  await expect(
    page.getByRole("button", { name: "Time Machine" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#log")).toBeInViewport();
  await expect(page.locator("li[data-open]").first()).toBeHidden();
});

test("lane chip toggles aria-pressed", async ({ page }) => {
  await page.goto("/");
  const chip = page
    .getByRole("group", { name: "Show lanes" })
    .getByRole("button")
    .first();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
});

test("contact form shows field errors on empty submit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Submit new issue" }).click();
  await expect(page.locator("#name-error")).toBeVisible();
  await expect(page.locator("#email-error")).toBeVisible();
  await expect(page.locator("#subject-error")).toBeVisible();
  await expect(page.locator("#message-error")).toBeVisible();
  await expect(page.locator("#contact-name")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByText(/^Sent\./)).toHaveCount(0);
});

test("command palette opens with Ctrl/Cmd+K and Escape restores focus", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open command menu" });
  await trigger.focus();
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await expect(dialog).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Search commands" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("command palette keyboard navigation wraps, traps Tab, filters, and runs Enter", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("ControlOrMeta+k");
  const input = page.getByRole("combobox", { name: "Search commands" });
  const options = page.getByRole("option");
  const count = await options.count();
  expect(count).toBeGreaterThan(2);

  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowUp");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowUp");
  await expect(options.last()).toHaveAttribute("aria-selected", "true");

  // Tab stays trapped on the search input.
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();

  // Filtering resets selection and Enter runs the active command.
  await input.fill("Switch theme");
  await expect(options).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("dialog", { name: "Command palette" }).getByRole("status"),
  ).toContainText(/^Theme: /);
});

test("contact prefill event fills subject, selects matching label, focuses message, and ignores overly long subjects", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent("contact:prefill", {
        detail: { subject: "Re: Project inquiry", label: "project" },
      }),
    );
  });
  await expect(page.locator('input[name="subject"]')).toHaveValue(
    "Re: Project inquiry",
  );
  await expect(
    page.locator('input[name="label"][value="project"]'),
  ).toBeChecked();
  await expect(page.locator('textarea[name="message"]')).toBeFocused();

  // Subjects over 120 chars are ignored.
  await page.evaluate(() => {
    window.dispatchEvent(
      new CustomEvent("contact:prefill", {
        detail: { subject: "x".repeat(121), label: "just saying hi" },
      }),
    );
  });
  await expect(page.locator('input[name="subject"]')).toHaveValue(
    "Re: Project inquiry",
  );
  await expect(
    page.locator('input[name="label"][value="project"]'),
  ).toBeChecked();
});

test("/pr/vnb renders and /pr/nope is 404", async ({ page }) => {
  const ok = await page.goto("/pr/vnb");
  expect(ok?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  const bad = await page.goto("/pr/nope");
  expect(bad?.status()).toBe(404);
});

test("/sitemap.xml lists only pages that load", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const urls = [...(await res.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(m[1]),
  );
  const paths = urls.map((u) => u.pathname);
  expect(paths).toEqual(expect.arrayContaining(["/", "/resume", "/pr/vnb"]));
  expect(new Set(urls.map((u) => u.origin)).size).toBe(1);
  for (const path of paths)
    expect((await request.get(path)).status(), path).toBe(200);
});

test("home has its own canonical URL and /resume does not inherit it", async ({
  page,
}) => {
  await page.goto("/");
  const canonical = page.locator('link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  const href = await canonical.getAttribute("href");
  expect(new URL(href ?? "").pathname).toBe("/");
  await page.goto("/resume");
  await expect(canonical).toHaveCount(0);
});

test("the sample contact email is not public", async ({ request }) => {
  for (const path of ["/email-preview", "/email-preview.html"])
    expect((await request.get(path)).status(), path).toBe(404);
});

test("/resume renders without a phone number", async ({ page }) => {
  const res = await page.goto("/resume");
  expect(res?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
  expect(text).not.toMatch(/\+\d[\d\s().-]{8,}/);
});

test("/resume links to a PDF hosted on the site", async ({ page, request }) => {
  await page.goto("/resume");
  const href = await page
    .getByRole("link", { name: /Download PDF/ })
    .getAttribute("href");
  expect(href).toMatch(/^\/[\w-]+\.pdf$/);
  const res = await request.get(href as string);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^application\/pdf\b/i);
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("no horizontal overflow at 375px on /", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const m = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(m.scroll).toBeLessThanOrEqual(m.client);
});

test("reduced motion: h1 visible, no outline animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  const info = await page.evaluate(() => {
    const word = document.querySelector(".plot-word") as SVGElement;
    const h1 = document.querySelector("h1") as HTMLElement;
    const w = getComputedStyle(word);
    return {
      wordAnim: w.animationName,
      stroke: w.stroke,
      h1Anim: getComputedStyle(h1).animationName,
      h1Opacity: getComputedStyle(h1).opacity,
    };
  });
  expect(info.wordAnim).toBe("none");
  expect(info.h1Anim).toBe("none");
  expect(info.h1Opacity).toBe("1");
  expect(info.stroke).toMatch(/none|transparent|rgba\(0, 0, 0, 0\)/);
});

const tourDialog = (page: Page) => page.getByRole("dialog", { name: /tour/i });

test("Time Machine: button shows the region and ArrowUp changes the readout", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Time Machine" }).click();
  const region = page.getByRole("region", { name: /time machine/i });
  await expect(region).toBeVisible();
  const readout = region.locator('p[aria-live="polite"]');
  const before = await readout.textContent();
  await expect(region.locator('article[data-i="0"]')).toHaveAttribute(
    "data-front",
    "",
  );
  await region.focus();
  await page.keyboard.press("ArrowUp");
  await expect(readout).not.toHaveText(before ?? "");
  await expect(region.locator('article[data-i="1"]')).toHaveAttribute(
    "data-front",
    "",
  );
  await page.keyboard.press("Home");
  await expect(region.locator('article[data-i="0"]')).toHaveAttribute(
    "data-front",
    "",
  );
});

test.describe("tour on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("Story button opens Career with the quiz; answer reveals 100,000+; Escape restores focus", async ({
    page,
  }) => {
    await page.goto("/");
    const story = page.locator("#view-switch-story");
    await story.scrollIntoViewIfNeeded();
    await story.click();
    const dialog = tourDialog(page);
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText("Career", { exact: true }).first(),
    ).toBeVisible();
    await expect(
      dialog.getByRole("heading", {
        name: /How many people used the mobile app/,
      }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: /100,000\+/ }).click();
    await expect(dialog.locator(".tour-big")).toContainText("100,000+");
    await expect(dialog).not.toContainText("%");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(story).toBeFocused();
  });

  test("Story button stops pulsing when a group is watched in another tab", async ({
    page,
    context,
  }) => {
    await page.goto("/");
    const pulse = page.locator("#view-switch-story .story-ring-pulse");
    await expect(pulse).toHaveCount(1);
    const other = await context.newPage();
    await other.goto("/");
    await other.evaluate(() =>
      localStorage.setItem("tour:seen-groups", '["hi"]'),
    );
    await expect(pulse).toHaveCount(0);
  });

  test("no horizontal overflow at 375px with the tour open", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    await page.locator("#view-switch-story").click();
    await expect(tourDialog(page)).toBeVisible();
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(m.scroll).toBeLessThanOrEqual(m.client);
  });
});

test("Take the tour in the hero opens the dialog at Hi", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Take the tour", exact: true })
    .first()
    .click();
  const dialog = tourDialog(page);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Hi", { exact: true }).first()).toBeVisible();
  await expect(dialog.getByRole("heading", { name: /I'm Hung/ })).toBeVisible();
});

test("/#tour opens the tour", async ({ page }) => {
  await page.goto("/#tour");
  await expect(tourDialog(page)).toBeVisible();
});

test("reply bar closes the tour and prefills the contact subject", async ({
  page,
}) => {
  await page.goto("/#tour");
  const dialog = tourDialog(page);
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /^Send a message about/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('input[name="subject"]')).toHaveValue(/^Re: /);
});

test("reduced motion: tour does not auto-advance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Now story" }).click();
  const dialog = tourDialog(page);
  await expect(dialog).toBeVisible();
  const position = dialog.locator(".tour-grp");
  const before = await position.textContent();
  expect(before).toMatch(/^Now · 1 of/);
  await page.waitForTimeout(6000);
  await expect(position).toHaveText(before ?? "");
  await expect(dialog.locator(".tour-run")).toHaveCount(0);
});
