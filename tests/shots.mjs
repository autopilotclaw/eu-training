// Screenshots aller Ansichten: WebKit (Safari) + Chromium, 390/1280/320, Light + Dark
import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
const URL = process.env.URL || "http://localhost:5173/#/eu";
// Neue Navigation: Prüfung → Tab "Üben" → Modus aus der Liste
const openPractice = async (page, label) => {
  if (await page.locator(".mback .link").isVisible()) await page.locator(".mback .link").click();
  else if (await page.locator(".stepbar").isVisible()) { await page.locator(".stepbar .link").first().click(); }
  await page.getByRole("radio", { name: "Üben", exact: true }).click();
  await page.locator(".pmenu .srow", { has: page.locator(".st", { hasText: new RegExp("^" + label) }) }).first().click();
};

const OUT = process.env.OUT || "shots";
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const combos = [
  ["webkit", 390, "light"], ["webkit", 390, "dark"], ["chromium", 1280, "light"], ["chromium", 1280, "dark"], ["webkit", 320, "light"],
];
const errors = [];
for (const [bn, w, scheme] of combos) {
  const browser = await (bn === "webkit" ? webkit : chromium).launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 2, hasTouch: w < 500 });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${bn}${w}${scheme}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${bn}${w}${scheme}: ${e.message}`));
  await page.goto(URL);
  const tag = `${bn}-${w}-${scheme}`;
  const snap = async (name, full = true) => {
    if (only && !name.startsWith(only)) return;
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/${name}-${tag}.png`, fullPage: full });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) errors.push(`${tag} ${name}: horizontal overflow ${over}px`);
  };
  const nav = (n) => page.getByRole("radio", { name: n, exact: true }).first().click();
  await snap("01-path", false);
  await openPractice(page, "EU-Städte"); await snap("02-hs");
  await page.locator(".opt").first().click(); await snap("03-hs-answered", false);
  await nav("Schreiben"); await snap("04-hs-type", false);
  await openPractice(page, "Kandidaten-Städte"); await page.getByRole("button", { name: /Auswahl/ }).click(); await snap("05-select");
  await openPractice(page, "Personen"); await snap("06-pe", false);
  await openPractice(page, "Tabellen"); await snap("07-table-learn");
  await nav("II. Institutionen"); await snap("08-table2-learn");
  await nav("Ansehen"); await snap("09-table2-look");
  await nav("Schreiben"); await snap("10-table2-write");
  await nav("Prüfung"); await snap("11-table2-exam");
  await openPractice(page, "Gesichter"); await snap("12-faces");
  await page.locator(".mback .link").click(); await nav("Lernpfad"); await page.getByRole("button", { name: /Komplette Aufgabe/ }).nth(2).click(); await snap("13-write");
  await page.getByRole("button", { name: /Lernpfad/ }).click();
  await page.getByRole("button", { name: /Lernliste ansehen/ }).click(); await snap("14-list");
  await page.getByRole("button", { name: /Lernpfad/ }).click();
  await page.getByRole("button", { name: /Komplette Aufgabe/ }).nth(3).click(); await snap("15-map", false);
  await browser.close();
}
console.log(errors.length ? errors.join("\n") : "keine Fehler");
