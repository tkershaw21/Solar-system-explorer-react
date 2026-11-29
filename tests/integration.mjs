import { spawn } from "node:child_process";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { ref, get, set, serverTimestamp } from "firebase/database";
import { HtmlValidate } from "html-validate";

// All writes in this test target local emulators, never the production project.
const projectId = "demo-solar-explorer";
const env = { ...process.env, VITE_USE_EMULATORS: "true" };
for (const key of Object.keys(env)) if (/proxy/i.test(key)) delete env[key];
const children = [];
const output = [];
let browser;
let testEnvironment;
function start(args) {
  const child = spawn(process.execPath, args, { env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  children.push(child);
  child.stdout.on("data", chunk => output.push(String(chunk)));
  child.stderr.on("data", chunk => output.push(String(chunk)));
  return child;
}
async function waitForUrl(url) {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url)).ok) return; } catch { /* Wait for child startup. */ }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  throw new Error(`Server not ready: ${url}\n${output.join("")}`);
}
const checks = [];
function pass(message) { checks.push(message); console.log(`PASS ${message}`); }
const catalog = JSON.parse(await readFile("firebase/firebase-data.json", "utf8"));
await mkdir("test-results", { recursive: true });

try {
  start(["node_modules/firebase-tools/lib/bin/firebase.js", "emulators:start", "--project", projectId, "--only", "auth,database"]);
  start(["node_modules/vite/bin/vite.js", "--host", "127.0.0.1"]);
  await waitForUrl("http://127.0.0.1:4400/emulators");
  await waitForUrl("http://127.0.0.1:5173");
  const databaseUrl = `http://127.0.0.1:9000/.json?ns=${projectId}-default-rtdb`;
  await waitForUrl("http://127.0.0.1:9099/");
  await new Promise(resolve => setTimeout(resolve, 1500));
  testEnvironment = await initializeTestEnvironment({ projectId: `${projectId}-default-rtdb`, database: { host: "127.0.0.1", port: 9000, rules: await readFile("firebase/database.rules.json", "utf8") } });
  await testEnvironment.withSecurityRulesDisabled(async context => set(ref(context.database(), "catalog"), catalog.catalog));
  // Seed the namespace used by the browser SDK too (Firebase defaults differ).
  const seeded = await fetch(databaseUrl, { method: "PUT", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" }, body: JSON.stringify(catalog) });
  assert(seeded.ok);
  const guest = testEnvironment.unauthenticatedContext().database();
  const member = testEnvironment.authenticatedContext("alice", { email: "alice@example.com" }).database();
  const message = { name: "Alice Example", email: "alice@example.com", subject: "General question", message: "Please share more information about Europa.", createdAt: serverTimestamp() };
  await assertFails(get(ref(guest, "catalog")));
  await assertSucceeds(get(ref(member, "catalog")));
  await assertFails(set(ref(member, "catalog"), {}));
  await assertSucceeds(set(ref(member, "contacts/alice/one"), message));
  await assertFails(set(ref(member, "contacts/alice/one"), message));
  await assertFails(set(ref(member, "contacts/bob/one"), message));
  await assertFails(set(ref(member, "contacts/alice/two"), { ...message, email: "bob@example.com" }));
  await assertFails(set(ref(member, "contacts/alice/three"), { ...message, message: "short" }));
  await assertFails(set(ref(member, "contacts/alice/four"), { ...message, extra: "not allowed" }));
  await assertFails(get(ref(member, "contacts")));
  pass("10 Firebase rule checks: authentication, ownership, field validation, and no overwrite");

  browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), headless: true, args: process.env.CHROMIUM_ARGS ? JSON.parse(process.env.CHROMIUM_ARGS) : ["--no-sandbox"] });
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  const validator = new HtmlValidate({ extends: ["html-validate:standard"], rules: { "void-style": "off", "doctype-style": "off" } });
  async function checkPage(label) {
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    assert.deepEqual(axe.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), [], `${label} accessibility`);
    const html = await validator.validateString(await page.content());
    if (!html.valid) await writeFile(`test-results/html-${label}.json`, JSON.stringify(html.results, null, 2));
    assert(html.valid, `${label} rendered HTML validation failed`);
  }
  await page.goto("http://127.0.0.1:5173/#/contact");
  await page.getByRole("heading", { name: "Welcome back" }).waitFor();
  assert.equal(new URL(page.url()).hash, "#/");
  pass("Logged-out direct route redirects to Home");
  await checkPage("home");
  await page.screenshot({ path: "test-results/home-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  const email = `explorer-${Date.now()}@example.com`;
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("FirstPass123!");
  await page.getByLabel("Confirm password", { exact: true }).fill("FirstPass123!");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByRole("heading", { name: "Contact Us", exact: true }).waitFor();
  pass("Signup returns user to requested protected page");
  await checkPage("contact");
  await page.getByLabel("Name", { exact: true }).fill("Test Explorer");
  await page.getByLabel("Subject", { exact: true }).selectOption("Website feedback");
  await page.getByLabel("Message", { exact: true }).fill("This is a local emulator test of the contact submission.");
  await page.getByRole("button", { name: "Send message", exact: true }).click();
  await page.getByText(/Your message was received and saved/).waitFor();
  const saved = await (await fetch(databaseUrl, { headers: { Authorization: "Bearer owner" } })).json();
  assert(Object.values(saved.contacts).some(messages => Object.values(messages).some(item => item.email === email && typeof item.createdAt === "number")));
  pass("Contact saved with authenticated email and server timestamp");
  await page.getByRole("link", { name: "Explore", exact: true }).click();
  await page.getByRole("heading", { name: "Choose your next discovery." }).waitFor();
  await checkPage("explore");
  await page.screenshot({ path: "test-results/explore-desktop.png", fullPage: true });
  await page.locator('a[href="#/explore/planets"]').click();
  await page.locator('a[href="#/explore/planets/earth"]').click();
  await page.getByRole("heading", { name: "Earth", exact: true }).waitFor();
  await checkPage("world");
  await page.reload();
  await page.getByRole("heading", { name: "Earth", exact: true }).waitFor();
  pass("Two-step catalog selection and direct-route refresh preserve signed-in access");
  await page.goBack();
  await page.getByRole("heading", { name: "Planets", exact: true }).waitFor();
  pass("Browser Back returns to category");
  await page.getByRole("link", { name: "Learn", exact: true }).click();
  await page.getByRole("heading", { name: "Solar system essentials" }).waitFor();
  await checkPage("learn");
  await page.getByRole("link", { name: "Change password", exact: true }).click();
  await page.getByLabel("Current password", { exact: true }).fill("wrong-password");
  await page.getByLabel("New password", { exact: true }).fill("SecondPass123!");
  await page.getByLabel("Confirm new password", { exact: true }).fill("SecondPass123!");
  await page.getByRole("button", { name: "Change password", exact: true }).click();
  await page.getByRole("alert").waitFor();
  pass("Wrong current password displays an inline Firebase error");
  await page.getByLabel("Current password", { exact: true }).fill("FirstPass123!");
  await page.getByRole("button", { name: "Change password", exact: true }).click();
  await page.getByText(/Your password has been changed/).waitFor();
  await checkPage("password");
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByRole("heading", { name: "Welcome back" }).waitFor();
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("FirstPass123!");
  await page.getByRole("button", { name: "Log in", exact: true }).last().click();
  await page.getByRole("alert").waitFor();
  await page.getByLabel("Password", { exact: true }).fill("SecondPass123!");
  await page.getByRole("button", { name: "Log in", exact: true }).last().click();
  await page.getByRole("button", { name: "Log out", exact: true }).waitFor();
  await page.getByRole("link", { name: "Explore", exact: true }).click();
  await page.getByRole("heading", { name: "Choose your next discovery." }).waitFor();
  pass("Password change, logout, old-password rejection, and new-password login");

  // A separate browser context represents another computer, with no shared storage.
  const second = await browser.newContext();
  const secondPage = await second.newPage();
  await secondPage.goto("http://127.0.0.1:5173/");
  await secondPage.getByLabel("Email address", { exact: true }).fill(email);
  await secondPage.getByLabel("Password", { exact: true }).fill("SecondPass123!");
  await secondPage.getByRole("button", { name: "Log in", exact: true }).last().click();
  await secondPage.getByRole("heading", { name: "Choose your next discovery." }).waitFor();
  const changedCatalog = structuredClone(catalog.catalog);
  changedCatalog.categories.planets.description = "Shared catalog update from the emulator.";
  await fetch(`http://127.0.0.1:9000/catalog.json?ns=${projectId}-default-rtdb`, { method: "PUT", headers: { Authorization: "Bearer owner", "Content-Type": "application/json" }, body: JSON.stringify(changedCatalog) });
  await page.getByText("Shared catalog update from the emulator.").waitFor();
  await secondPage.getByText("Shared catalog update from the emulator.").waitFor();
  pass("Two independent browser sessions receive the same Firebase catalog update");
  await second.close();
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/explore", "/learn", "/contact", "/password"]) {
      await page.goto(`http://127.0.0.1:5173/#${path}`);
      await page.getByRole("heading", { level: 1 }).waitFor();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert(!overflow, `Horizontal overflow at ${width}px on ${path}`);
    }
    if (width === 390) {
      await page.goto("http://127.0.0.1:5173/#/explore");
      await page.getByRole("heading", { name: "Choose your next discovery." }).waitFor();
      await page.screenshot({ path: "test-results/explore-mobile.png", fullPage: true });
    }
  }
  pass("No horizontal page overflow at 320, 390, 768, and 1366 pixels on five routes");
  assert.deepEqual(pageErrors, []);
  pass("No browser runtime errors; six pages pass automated accessibility and rendered HTML validation");
  await writeFile("test-results/integration-summary.json", JSON.stringify({ checks }, null, 2));
} finally {
  await browser?.close();
  await testEnvironment?.cleanup();
  for (const child of children) {
    try {
      if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      else process.kill(-child.pid, "SIGTERM");
    } catch { /* Already exited. */ }
  }
}
