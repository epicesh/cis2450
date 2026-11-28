import { chromium, expect } from "@playwright/test";
const url = process.env.STAGEHAND_TEST_URL || "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {},
);
const firebase = process.env.STAGEHAND_TEST_ACCOUNTS === "emulated";
const stamp = Date.now();
async function device(role, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url);
  if (process.env.STAGEHAND_TEST_ACCOUNTS === "guest") {
    await page.getByRole("button", { name: "Continue as guest" }).click();
    await page.getByLabel("Assigned role").selectOption(role);
    await page.getByRole("button", { name: "Join show" }).click();
  } else if (firebase) {
    await page.getByRole("button", { name: "Create an account" }).click();
    await page.getByLabel("Email").fill(role + "-" + stamp + "@example.test");
    await page.getByLabel("Password").fill("emulator-only-password");
    await page
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await page.getByLabel("Assigned role").selectOption(role);
    await page.getByRole("button", { name: "Join show" }).click();
  } else await page.getByLabel("Role on this device").selectOption(role);
  await expect(page.getByText("Connected", { exact: true })).toBeVisible();
  return page;
}
try {
  const manager = await device("manager", 1024, 768);
  manager.on("dialog", (dialog) => dialog.accept());
  await manager.getByRole("button", { name: "Reset show" }).click();
  const sound = await device("tom", 390, 844),
    deck = await device("maya", 360, 800);
  await sound.getByRole("button", { name: "✓ Ready", exact: true }).click();
  await expect(manager.getByText("Ready", { exact: true })).toBeVisible();
  await manager.getByRole("button", { name: "Ⅱ Hold" }).click();
  await expect(deck.getByText(/Show on HOLD/)).toBeVisible();
  await manager.getByRole("button", { name: "▶ Resume" }).click();
  await manager.getByRole("button", { name: "Inspect dependencies" }).click();
  await expect(manager.locator(".react-flow__node")).toHaveCount(5);
  await manager.getByRole("button", { name: "Skip selected cue" }).click();
  await manager.getByRole("button", { name: "Notify affected crew" }).click();
  for (const page of [sound, deck]) {
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.getByRole("button", { name: "Got it" }).click();
  }
  await expect(
    manager.getByText("Alert acknowledged", { exact: true }),
  ).toHaveCount(2);
  await manager.getByRole("button", { name: "▶ Send GO" }).click();
  await expect(deck.getByText("GO · FLY 2 · All hands")).toBeVisible();
  await manager.getByRole("button", { name: "Reset show" }).click();
  await sound.getByRole("button", { name: /Watch glance/ }).click();
  await expect(
    sound.getByRole("button", { name: "Tap · Ready" }),
  ).toBeVisible();
  await manager.getByRole("button", { name: "Edit sequence" }).click();
  await manager.getByRole("button", { name: "Add cue" }).click();
  await manager.getByRole("button", { name: "Save changes" }).click();
  await expect(manager.getByText(/6 cues/)).toBeVisible();
  await manager.getByRole("button", { name: "Reset show" }).click();
  await manager.getByRole("button", { name: /Crew readiness/ }).click();
  await expect(manager.getByText("0 of 2 ready")).toBeVisible();
  console.log("Three-device rehearsal passed.");
} finally {
  await browser.close();
}
