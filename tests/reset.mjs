// "Alles löschen" unten auf jeder Seite: löscht wirklich alles von dieser Seite, auch die Fotos
import { webkit } from "playwright";
const URL = process.env.URL || "http://localhost:5173/#/eu";
// Neue Navigation: Prüfung → Tab "Üben" → Modus aus der Liste
const openPractice = async (page, label) => {
  if (await page.locator(".mback .link").isVisible()) await page.locator(".mback .link").click();
  else if (await page.locator(".stepbar").isVisible()) { await page.locator(".stepbar .link").first().click(); }
  await page.getByRole("radio", { name: "Üben", exact: true }).click();
  await page.locator(".pmenu .srow", { has: page.locator(".st", { hasText: new RegExp("^" + label) }) }).first().click();
};

const b = await webkit.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const expect0 = async (c) => { if (!(await c)) errs.push("Footer fehlt"); }; const errs = []; p.on("pageerror", (e) => errs.push(e.message));
await p.goto(URL);
await p.evaluate(() => {
  localStorage.setItem("eu-path", JSON.stringify({ b1a: 1, b1b: 1 }));
  localStorage.setItem("eu-score", JSON.stringify({ b1c: { ok: 3, n: 6 } }));
  localStorage.setItem("eu-wrong", JSON.stringify(["Frankreich"]));
  localStorage.setItem("eu-twrite-t1", JSON.stringify({ "0_0": "Bundestag" }));
  localStorage.setItem("eu-tfocus", JSON.stringify({ "t1:c0": true }));
  localStorage.setItem("eu-faces", JSON.stringify({ x: "data:" }));
  localStorage.setItem("andere-seite", "bleibt");
});
await p.reload();
const before = await p.locator(".ptop .muted .num").textContent();
await p.screenshot({ path: "shots/reset-390.png" });
p.once("dialog", (d) => d.accept());
// auch vom Üben-Tab aus, unten auf der Seite (in Übungen selbst gibt es den Knopf nicht)
await p.getByRole("radio", { name: "Üben", exact: true }).click();
await expect0(p.locator(".foot").isVisible());
const btn = p.getByRole("button", { name: "Sozialkunde löschen", exact: true });
await btn.scrollIntoViewIfNeeded();
await p.screenshot({ path: "shots/reset-table-390.png" });
await btn.click();
await p.waitForLoadState("load");
await p.waitForTimeout(500);
// leere Standardwerte, die die App beim Start selbst schreibt, zählen nicht
const keys = await p.evaluate(() => Object.keys(localStorage).filter((k) => !["{}", "[]"].includes(localStorage.getItem(k))).sort());
await p.getByRole("radio", { name: "Lernpfad", exact: true }).click();
const after = await p.locator(".ptop .muted .num").textContent();
const ok = before.startsWith("2 von") && after.startsWith("0 von") && keys.join() === "andere-seite" && !errs.length;
console.log(ok ? "reset: alles grün" : `reset: FEHLER vorher=${before} nachher=${after} keys=${keys} ${errs}`);
await b.close(); process.exit(ok ? 0 : 1);
