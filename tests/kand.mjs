// Kandidaten-Tabelle: alle 4 Modi, Meine Fehler, Schreiben mit Tippfehlern, Alternativen und Akzenten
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
const log = (...a) => console.log(`[kand-${bn}-${w}-${scheme}]`, ...a);
const expect = async (cond, msg) => { if (!(await cond)) { errors.push("FAIL: " + msg); log("FAIL", msg); } };
const radio = (name) => page.getByRole("radio", { name, exact: true }).first();
const btn = (name) => page.getByRole("button", { name, exact: true });
const text = (sel) => page.locator(sel).first().textContent();
const noOverflow = async (where) => expect(page.evaluate(() => document.documentElement.scrollWidth - innerWidth).then((o) => o <= 0), `kein Überlauf: ${where}`);

await page.goto(URL);
await page.waitForFunction(() => window.__EU);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => window.__EU);
const tb = await page.evaluate(() => window.__EU.KTAB);
await openPractice(page, "Kandidaten-Tabelle");

// 1. Ansehen
await page.waitForSelector(".tables");
await expect(page.locator(".grid .got").count().then((c) => c === 18), "Ansehen: 18 Einträge");
await expect(page.locator(".grid .grp").allTextContents().then((a) => a.join("|") === "Westbalkan (5)|Osten (4)"), "Gruppen-Überschriften");
await expect(page.getByText("Serbische Bären mögen nur Apfel (S, B, M, N, A)").isVisible(), "Eselsbrücke");
await expect(page.getByText("Türkei = Ankara, nicht Istanbul").isVisible(), "Falle");
await expect(page.getByText("Kosovo (RKS): nur potenzieller Kandidat, kein offizieller").isVisible(), "Kosovo-Hinweis");
await noOverflow("Ansehen");

// 2. Üben: ein Fehlversuch, dann alles richtig → Meine Fehler (1) → nur dieses Land
await radio("Üben").click();
await solveTable(page, { bn, view: "Üben", tb, expect });
await expect(page.locator(".trayend .done1").isVisible(), "Üben komplett");
await noOverflow("Üben");
const mf = page.locator(".fpick [role=radio]", { hasText: /^Meine Fehler \(1\)$/ });
await expect(mf.waitFor({ timeout: 3000 }).then(() => true, () => false), "Chip Meine Fehler (1)");
await mf.click();
await page.waitForSelector('.tables[data-focus="w"]');
await expect(page.locator(".grid tbody tr:not(.grp)").count().then((c) => c === 1), "Meine Fehler: nur 1 Land");
await solveTable(page, { bn, view: "Üben", tb, expect, wrongFirst: false });
await expect(page.locator(".fpick").getByText("Meine Fehler (0)").waitFor({ timeout: 3000 }).then(() => true, () => false), "danach keine Fehler mehr");
await btn("Jetzt ganze Tabelle").click();

// 3. Prüfung: ✕ nimmt raus, ein Fehler, Falsche nochmal
await radio("Prüfung").click();
const chipT = await text(".tray .chip.big");
const it0 = tb.items.find((x) => x[0] === chipT);
await page.locator(`td.cell[data-r="${(it0[1] + 1) % 9}"][data-c="${it0[2]}"]`).click();
await expect(text(".tray .cnt").then((s) => s.startsWith("1 von 18")), "Prüfung: ohne Feedback eingetragen");
await expect(page.locator(".got.no, .hintline").count().then((c) => c === 0), "Prüfung: kein Feedback");
await page.locator(".got.pend .rm").first().click();
await expect(text(".tray .cnt").then((s) => s.startsWith("0 von 18")), "✕ nimmt Eintrag raus");
let first = true;
for (let i = 0; i < 18; i++) {
  const t = await text(".tray .chip.big");
  const it = tb.items.find((x) => x[0] === t);
  const r = first ? (it[1] + 1) % 9 : it[1];
  first = false;
  await page.locator(`td.cell[data-r="${r}"][data-c="${it[2]}"]`).click();
}
await btn("Auswerten").click();
await expect(text(".tray .score").then((s) => s === "17 von 18"), "Prüfung: 17 von 18");
await expect(page.locator(".got.no").count().then((c) => c === 1), "Falscher Eintrag rot");
{
  // in der falschen Zelle steht die Lösung genau dieser Zelle
  const bad = page.locator("td.cell:has(.got.no)").first();
  const [r, c] = [Number(await bad.getAttribute("data-r")), Number(await bad.getAttribute("data-c"))];
  const want = tb.items.find((x) => x[1] === r && x[2] === c)[0];
  await expect(bad.locator(".fix").textContent().then((s) => s.startsWith("Richtig: " + want)), "Prüfung: richtige Antwort der Zelle angezeigt");
}
await btn("Falsche nochmal").click();
await expect(text(".tray .cnt").then((s) => s.startsWith("17 von 18")), "Falsche nochmal: nur der falsche zurück");
{
  const t = await text(".tray .chip.big");
  const it = tb.items.find((x) => x[0] === t);
  await page.locator(`td.cell[data-r="${it[1]}"][data-c="${it[2]}"]`).click();
  await btn("Auswerten").click();
}
await expect(text(".tray .score").then((s) => s === "18 von 18"), "Prüfung nach Falsche nochmal: 18 von 18");
await noOverflow("Prüfung");

// 4a. Schreiben Hauptstädte: Tippfehler, Alternativen, Akzente, klein geschrieben
await radio("Schreiben").click();
await radio("Hauptstädte").click();
const typed = {
  Serbien: ["srb", "Belgrat"], "Bosnien und Herzegowina": ["bih", "sarajevo"], Montenegro: ["MNE", "Podgorica"],
  Nordmazedonien: ["NMK", "Skopje"], Albanien: ["al", "Tirana"], Ukraine: ["UA", "Kyiv"], Moldau: ["MD", "Chisinau"],
  Georgien: ["GE", "Tbilisi"], Türkei: ["TR", "Istanbul"],
};
for (const [L, [k, h]] of Object.entries(typed)) {
  await page.getByLabel(`${L} · Kürzel`, { exact: true }).fill(k);
  await page.getByLabel(`${L} · Hauptstadt`, { exact: true }).fill(h);
}
await btn("Auswerten").click();
await expect(text(".tray .score").then((s) => s === "17 von 18"), "Stufe a: Istanbul falsch → 17 von 18");
await expect(page.getByText("Richtig geschrieben: Belgrad").isVisible(), "Tippfehler grün mit richtiger Schreibweise");
await expect(page.getByText("Richtig: Ankara").isVisible(), "Istanbul → Richtig: Ankara");
await expect(page.locator(".kf-note").textContent().then((s) => s === tb.trap), "Istanbul → Falle Türkei angezeigt");
await noOverflow("Schreiben a");
await btn("Falsche nochmal").click();
await page.getByLabel("Türkei · Hauptstadt", { exact: true }).fill("ankara");
await expect(text(".kcount").then((s) => s === "18 von 18 ausgefüllt"), "Zähler ausgefüllt");
// Enter im letzten Feld wertet aus
await page.getByLabel("Türkei · Hauptstadt", { exact: true }).press("Enter");
await expect(text(".tray .score").then((s) => s === "18 von 18"), "Stufe a: 18 von 18");

// 4b. Alles aus dem Kopf: Reihenfolge egal, Alternativen und Tippfehler beim Land
await radio("Alles aus dem Kopf").click();
const rows = [
  ["Türkei", "TR", "Ankara"], ["Moldawien", "md", "Chișinău"], ["Gorgien", "GE", "Tiflis"], ["Bosnien", "BIH", "Sarajevo"],
  ["ukraine", "UA", "Kyjiw"], ["Albanien", "AL", "Tirana"], ["Serbien", "SRB", "Belgrad"], ["Nordmazedonien", "NMK", "Skopje"],
  ["Montenegro", "MNE", "Podgorika"],
];
for (let i = 0; i < 9; i++)
  for (let c = 0; c < 3; c++) await page.getByLabel(`Zeile ${i + 1} · ${["Land", "Kürzel", "Hauptstadt"][c]}`, { exact: true }).fill(rows[i][c]);
// Enter springt ins nächste Feld
await page.getByLabel("Zeile 1 · Hauptstadt", { exact: true }).press("Enter");
await expect(page.evaluate(() => document.activeElement?.getAttribute("aria-label")).then((v) => v === "Zeile 2 · Land"), "Enter → nächstes Feld");
await btn("Auswerten").click();
await expect(text(".tray .score").then((s) => s === "27 von 27"), "Stufe b: 27 von 27");
await expect(page.getByText("Richtig geschrieben: Georgien").isVisible(), "Land mit Tippfehler erkannt");
await expect(page.getByText("Richtig geschrieben: Podgorica").isVisible(), "Hauptstadt mit Tippfehler");
await noOverflow("Schreiben b");
// ein Land weglassen → fehlt
await btn("Antworten bearbeiten").click();
await page.getByLabel("Zeile 1 · Land", { exact: true }).fill("Kosovo");
await btn("Auswerten").click();
await expect(text(".tray .score").then((s) => s === "24 von 27"), "Kosovo zählt nicht: 24 von 27");
await expect(page.getByText("Fehlt noch: Türkei.").isVisible(), "Fehlt noch: Türkei");
await expect(page.locator(".kbrow .kf.no").first().textContent().then((s) => s === tb.note), "Kosovo: genauer Grund");

// Fortschritt bleibt nach Neuladen
await page.reload();
await openPractice(page, "Kandidaten-Tabelle");
await radio("Schreiben").click();
await expect(page.getByLabel("Zeile 1 · Land", { exact: true }).inputValue().then((v) => v === "Kosovo"), "Eingaben gespeichert");
await expect(page.locator(".fpick").count().then((c) => c === 0), "Stufe b ohne Auswahl-Chips");
await browser.close();
log(errors.length ? "FEHLER:\n" + errors.join("\n") : "alles grün");
process.exit(errors.length ? 1 : 0);
