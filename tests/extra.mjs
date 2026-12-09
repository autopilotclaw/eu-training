// Gesichter-Upload + Auswahl "Meine Fehler"
import { webkit, chromium } from "playwright";
const URL = process.env.URL || "http://localhost:5173/#/eu";
// Neue Navigation: Prüfung → Tab "Üben" → Modus aus der Liste
const openPractice = async (page, label) => {
  if (await page.locator(".mback .link").isVisible()) await page.locator(".mback .link").click();
  else if (await page.locator(".stepbar").isVisible()) { await page.locator(".stepbar .link").first().click(); }
  await page.getByRole("radio", { name: "Üben", exact: true }).click();
  await page.locator(".pmenu .srow", { has: page.locator(".st", { hasText: new RegExp("^" + label) }) }).first().click();
};

const errors = [];
for (const bt of [webkit, chromium]) {
  const b = await bt.launch();
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  // Testbild erzeugen (Canvas im Browser, nichts aus dem Netz)
  const png = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 1200; c.height = 900; const g = c.getContext("2d"); g.fillStyle = "#4a7"; g.fillRect(0, 0, 1200, 900); return c.toDataURL("image/png").split(",")[1]; });
  const buf = Buffer.from(png, "base64");
  await openPractice(page, "Gesichter");
  const inputs = page.locator('.frow input[type=file]');
  await inputs.nth(0).setInputFiles({ name: "a.png", mimeType: "image/png", buffer: buf });
  await page.waitForFunction(() => document.querySelectorAll(".frow img").length === 1);
  await inputs.nth(1).setInputFiles({ name: "b.png", mimeType: "image/png", buffer: buf });
  await page.waitForFunction(() => document.querySelectorAll(".frow img").length === 2);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("eu-faces")));
  const dims = await page.evaluate(() => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.width, i.height]); i.src = Object.values(JSON.parse(localStorage.getItem("eu-faces")))[0]; }));
  if (Object.keys(stored).length !== 2) errors.push("Fotos nicht gespeichert");
  if (Math.min(...dims) !== 360) errors.push("Foto nicht verkleinert: " + dims);
  await page.getByRole("button", { name: "Training starten" }).click();
  await page.waitForSelector("img.face");
  await page.locator(".opt").first().click();
  await page.waitForSelector(".fb b");
  // Meine Fehler
  await openPractice(page, "Kandidaten-Städte");
  await page.waitForSelector(".quiz");
  const q = await page.locator(".q").textContent();
  const ans = await page.evaluate((q) => window.__EU.KAND.find((x) => x.a === q).b, q);
  await page.locator(".opt", { hasNotText: ans }).first().click();
  // Auswahl auf dieses Land eingrenzen, Runde beenden
  await page.getByRole("button", { name: /Auswahl/ }).click();
  await page.getByRole("button", { name: "Keine" }).click();
  await page.getByRole("button", { name: q, exact: true }).click();
  await page.getByRole("button", { name: "Los mit 1 Land" }).click();
  await page.locator(".opt", { hasNotText: ans }).first().click(); await page.keyboard.press("Enter");
  await page.locator(".opt").filter({ hasText: new RegExp("^" + ans) }).click();
  await page.waitForSelector(".done");
  await page.getByRole("button", { name: /Auswahl/ }).click();
  const mf = await page.getByRole("button", { name: /Meine Fehler/ }).textContent();
  if (mf !== "Meine Fehler (1)") errors.push("Meine Fehler falsch: " + mf);
  await b.close();
}
console.log(errors.length ? errors.join("\n") : "extra: alles grün");
process.exit(errors.length ? 1 : 0);
