import { chromium, expect } from "@playwright/test";
const url = process.env.STAGEHAND_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {},
);
async function device(role, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url);
  await page.locator('input[value="' + role + '"]').check();
  await page.getByRole("button", { name: "Join rehearsal as guest" }).click();
  await expect(page.getByText("Connected", { exact: true })).toBeVisible();
  return page;
}
// Both isolated browser sessions use the same host clock. Timestamp the actual
// click and first matching DOM update, independently of Playwright polling.
async function measureCall(button, receiver, expected) {
  await receiver.evaluate((text) => {
    window.cueObservation?.disconnect();
    window.cueVisibleAt = null;
    window.cueObservation = new MutationObserver(() => {
      if (
        document.body.innerText
          .split("\n")
          .some((line) => line.trim().toLowerCase() === text.toLowerCase())
      ) {
        window.cueVisibleAt = Date.now();
        window.cueObservation.disconnect();
      }
    });
    window.cueObservation.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }, expected);
  await button.evaluate((el) =>
    el.addEventListener("click", () => (window.cueClickedAt = Date.now()), {
      once: true,
      capture: true,
    }),
  );
  await button.click();
  await receiver.waitForFunction(() => window.cueVisibleAt !== null);
  const start = await button.page().evaluate(() => window.cueClickedAt);
  console.log(
    expected,
    (await receiver.evaluate(() => window.cueVisibleAt)) - start,
    "ms",
  );
}
try {
  const manager = await device("manager", 1024, 768);
  manager.on("dialog", (dialog) => dialog.accept());
  await manager.getByRole("button", { name: "Reset show" }).click();
  await manager.getByRole("button", { name: "▶ Send GO" }).click();
  const sound = await device("tom", 390, 844),
    deck = await device("maya", 360, 800);
  await measureCall(
    sound.getByRole("button", { name: "✓ Ready", exact: true }),
    manager,
    "READY",
  );
  await expect(manager.getByText("Ready", { exact: true })).toBeVisible();
  await measureCall(
    manager.getByRole("button", { name: "Ⅱ Hold" }),
    deck,
    "Show on HOLD · Wait for the stage manager.",
  );
  await expect(deck.getByText(/Show on HOLD/)).toBeVisible();
  await manager.getByRole("button", { name: "▶ Resume" }).click();
  await manager.getByRole("button", { name: "Inspect dependencies" }).click();
  await expect(manager.locator(".react-flow__node")).toHaveCount(3);
  await manager.getByRole("button", { name: "Skip selected cue" }).click();
  await manager.getByRole("button", { name: "Notify affected crew" }).click();
  for (const page of [sound, deck]) {
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.getByRole("button", { name: "Got it" }).click();
  }
  await expect(
    manager.getByText("Alert acknowledged", { exact: true }),
  ).toHaveCount(2);
  await measureCall(
    manager.getByRole("button", { name: "▶ Send GO" }),
    deck,
    "GO · FLY 2 · All hands",
  );
  await expect(deck.getByText("GO · FLY 2 · All hands")).toBeVisible();
  await manager.getByRole("button", { name: "Reset show" }).click();
  await sound.getByRole("button", { name: /Watch glance/ }).click();
  await expect(
    sound.getByRole("button", { name: "Tap · Ready" }),
  ).toBeVisible();
  await manager.getByRole("button", { name: /Crew readiness/ }).click();
  await expect(manager.getByText("0 of 3 ready")).toBeVisible();
  await manager.getByRole("button", { name: /Live cueboard/ }).click();
  await manager.getByRole("button", { name: "Edit sequence" }).click();
  const cue = manager.getByRole("group", { name: "SQ 7", exact: true });
  await cue.getByLabel("name", { exact: true }).fill("Door slam reprise");
  await cue.getByLabel("Depends on").selectOption("");
  await manager.getByRole("button", { name: "Save changes" }).click();
  await expect(
    sound.getByRole("heading", { name: "Door slam reprise" }),
  ).toBeVisible();
  await manager.getByRole("button", { name: "Notify affected crew" }).click();
  await expect(sound.getByRole("alertdialog")).toBeVisible();
  await manager.getByRole("button", { name: "Reset show" }).click();
  await expect(
    sound.getByRole("heading", { name: "Door slam", exact: true }),
  ).toBeVisible();
  console.log("Three-device rehearsal passed.");
} finally {
  await browser.close();
}
