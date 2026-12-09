// Einzelne Spalten und Zeilen: jede Spalte und jede Zeile jeder Tabelle in Üben, Prüfung und Schreiben,
// plus Ansehen. Prüft Zähler, Anzeige, "Nächste ..."-Knopf, Haken und den Sprung zur ganzen Tabelle.
import { chromium, webkit } from "playwright";
import { solveTable } from "./solve.mjs";
const URL = process.env.URL || "http://localhost:5173/#/eu";
// Neue Navigation: Prüfung → Tab "Üben" → Modus aus der Liste
const openPractice = async (page, label) => {
  if (await page.locator(".mback .link").isVisible()) await page.locator(".mback .link").click();
  else if (await page.locator(".stepbar").isVisible()) { await page.locator(".stepbar .link").first().click(); }
  await page.getByRole("radio", { name: "Üben", exact: true }).click();
  await page.locator(".pmenu .srow", { has: page.locator(".st", { hasText: new RegExp("^" + label) }) }).first().click();
};

const [bn = "webkit", w = "390", scheme = "light"] = process.argv.slice(2);
const browser = await (bn === "webkit" ? webkit : chromium).launch();
const ctx = await browser.newContext({ viewport: { width: +w, height: +w < 500 ? 844 : 900 }, colorScheme: scheme, hasTouch: +w < 500 });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
const log = (...a) => console.log(`[focus-${bn}-${w}-${scheme}]`, ...a);
const expect = async (cond, msg) => { if (!(await cond)) { errors.push("FAIL: " + msg); log("FAIL", msg); } };
const radio = (name) => page.getByRole("radio", { name, exact: true }).first();
const pick = (name) => page.locator(".fpick [role=radio]", { hasText: new RegExp("^" + name.replace(/[()]/g, "\\$&") + "$") }).first();

await page.goto(URL);
await page.waitForFunction(() => window.__EU);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => window.__EU);
const TABLES = await page.evaluate(() => window.__EU.TABLES);
await openPractice(page, "Tabellen");

let runs = 0;
for (const tb of TABLES) {
  await radio(tb.name).click();
  for (const view of ["Ansehen", "Üben", "Prüfung", "Schreiben"]) {
    await radio(view).click();
    for (const kind of ["c", "r"]) {
      const names = kind === "c" ? tb.cols : tb.rows;
      const word = kind === "c" ? "Spalte" : "Zeile";
      for (let i = 0; i < names.length; i++) {
        await pick(names[i]).click();
        await page.waitForSelector(`.tables[data-focus="${kind}${i}"]`);
        await expect(pick(names[i]).getAttribute("aria-checked").then((v) => v === "true"), `${names[i]} aktiv`);
        // Anzeige: nur die gewählte Spalte bzw. Zeile
        const inF = (x) => (kind === "c" ? x[2] === i : x[1] === i);
        const cnt = tb.items.filter(inF).length;
        if (view === "Ansehen") {
          const shown = await page.locator(".grid .got").allTextContents();
          await expect(Promise.resolve(shown.length === cnt && tb.items.filter(inF).every((x) => shown.includes(x[0]))), `Ansehen ${tb.name} ${names[i]}: nur ${cnt} Begriffe`);
          runs++;
          continue;
        }
        const cols = await page.locator(".grid thead th").count();
        const turned = kind === "r" && +w <= 600 && tb.cols.length > 2;
        const want = kind === "c" || turned ? 2 : tb.cols.length + 1;
        await expect(Promise.resolve(cols === want), `${tb.name} ${names[i]}: ${want - 1} Spalte(n) sichtbar, ist ${cols - 1}`);
        await solveTable(page, { bn, view, tb, expect, wrongFirst: i === 0 });
        // Knopf zur nächsten Spalte/Zeile bzw. zur ganzen Tabelle
        const label = i < names.length - 1 ? `Nächste ${word}: ${names[i + 1]}` : "Jetzt ganze Tabelle";
        await expect(page.getByRole("button", { name: label, exact: true }).isVisible(), `Knopf "${label}"`);
        if (view !== "Üben") await expect(pick(names[i]).locator(".fok").isVisible(), `Haken bei ${names[i]}`);
        // Ein Klick auf "Neu starten" setzt die Auswahl sofort zurück (Schreiben: mit Rückgängig)
        if (i === 0) {
          await page.getByRole("button", { name: "Neu starten", exact: true }).click();
          if (view === "Schreiben") {
            await expect(page.locator(".win").evaluateAll((a) => a.every((t) => t.value === "")), `Neu starten leert Felder (${names[i]})`);
            await page.getByRole("button", { name: "Rückgängig", exact: true }).click();
            await expect(page.locator(".win").evaluateAll((a) => a.every((t) => t.value !== "")), `Rückgängig holt Text zurück (${names[i]})`);
          } else await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith(`0 von ${cnt}`)), `Neu starten: 0 von ${cnt} (${names[i]})`);
        }
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        await expect(Promise.resolve(over <= 0), `kein Überlauf bei ${names[i]}`);
        runs++;
      }
      // nach der letzten: ganze Tabelle
      if (view !== "Ansehen") {
        await page.getByRole("button", { name: "Jetzt ganze Tabelle", exact: true }).click();
        await page.waitForSelector('.tables[data-focus=""]');
        const n = tb.items.length;
        if (view === "Schreiben") await expect(page.locator(".win").count().then((c) => c === tb.rows.length * tb.cols.length), "ganze Tabelle: alle Felder");
        else await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith(`0 von ${n}`)), `ganze Tabelle: 0 von ${n}`);
      }
    }
  }
}
// Haken bleiben nach Neuladen (localStorage)
await page.reload();
await openPractice(page, "Tabellen");
await radio(TABLES[1].name).click();
await expect(page.locator(".fpick .fok").count().then((c) => c === TABLES[1].cols.length + TABLES[1].rows.length), "Haken nach Neuladen gespeichert");
await browser.close();
log(`${runs} Abschnitte geprüft`);
log(errors.length ? "FEHLER:\n" + errors.join("\n") : "alles grün");
process.exit(errors.length ? 1 : 0);
