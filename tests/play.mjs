// Spielt den kompletten Lernpfad (alle 24 Schritte, alle Modi) einmal durch.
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
let mainReady = false;
ctx.on("page", (p) => mainReady && p.close()); // externer bpb-Link
const page = await ctx.newPage();
mainReady = true;
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
const log = (...a) => console.log(`[${bn}-${w}-${scheme}]`, ...a);
const expect = async (cond, msg) => { if (!(await cond)) { errors.push("FAIL: " + msg); log("FAIL", msg); } };
await page.goto(URL);
await page.waitForFunction(() => window.__EU);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForFunction(() => window.__EU);

const stepName = () => page.locator(".stepbar .sb b").textContent();
const click = (role, name) => page.getByRole(role, { name, exact: true }).first().click();

async function table() {
  // Im Lernpfad gibt es keine Umschalter, nur die Zeile "Tabelle · Modus"
  const ctxt = (await page.locator(".tctx").textContent()).trim();
  const cut = ctxt.lastIndexOf(" · ");
  const tname = ctxt.slice(0, cut), view = ctxt.slice(cut + 3);
  const tb = await page.evaluate((n) => [...window.__EU.TABLES, window.__EU.KTAB].find((t) => t.name === n), tname);
  if (view === "Ansehen") return click("button", "Gelesen, nächster Schritt");
  // "Spalte für Spalte" / "Zeile für Zeile": alle Abschnitte nacheinander
  for (let g = 0; g < 10; g++) {
    await solveTable(page, { bn, view, tb, expect });
    const nx = page.getByRole("button", { name: /^Nächste (Spalte|Zeile): / });
    if (await nx.count()) { log("  weiter:", await nx.textContent()); await nx.click(); continue; }
    return click("button", "Nächster Schritt");
  }
}

async function quiz() {
  let wrongOnce = false;
  for (let guard = 0; guard < 200; guard++) {
    if (await page.locator(".done .big").count()) break;
    if (!(await page.locator(".q").count())) { log("kein .q:", (await page.locator("main").innerText()).slice(0, 300).replace(/\n/g, " | ")); break; }
    const lab = await page.locator(".lab").textContent();
    const q = await page.locator(".q").textContent();
    const ans = await page.evaluate(([lab, q]) => {
      const E = window.__EU;
      for (const d of Object.values(E.QUIZZES)) {
        const fi = d.lab.indexOf(lab);
        if (fi < 0) continue;
        const flip = fi === 1 || (d.lab.length === 1 ? false : false);
        const x = d.set.find((x) => (flip ? x.b : x.a) === q);
        if (x) return flip ? x.a : x.b;
      }
      return null;
    }, [lab, q]);
    if (!ans) { errors.push("keine Antwort für " + q); break; }
    const typing = await page.locator(".typebox input").count();
    if (typing) {
      const input = page.locator(".typebox input");
      if (!wrongOnce) { await input.fill("xyz"); await input.press("Enter"); wrongOnce = true;
        await expect(page.locator(".fb .no").isVisible(), "falsche Eingabe wird rot"); await page.keyboard.press("Enter"); continue; }
      await input.fill(ans.length > 5 ? ans.slice(0, -1) + "x" : ans); // Tippfehler-Toleranz testen
      await input.press("Enter");
    } else {
      const opts = await page.locator(".opt span").allTextContents();
      if (!wrongOnce) { const k = opts.findIndex((o) => o !== ans); await page.keyboard.press(String(k + 1)); wrongOnce = true;
        await expect(page.locator(".fb .no").isVisible(), "falsche Antwort per Taste");
        await page.locator(".quiz").click({ position: { x: 5, y: 5 } }); continue; }
      await page.locator(".opt", { hasText: new RegExp("^" + ans.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\d?$") }).first().click();
    }
    await expect(page.locator(".fb .ok").isVisible(), "richtige Antwort: " + q);
    await page.keyboard.press("Enter");
  }
  await expect(page.locator(".done .big").isVisible(), "Quiz fertig");
  return click("button", "Nächster Schritt");
}

async function mapx() {
  const rows = await page.evaluate(() => window.__EU.MAPC);
  const xr = page.locator(".xrow");
  for (let i = 0; i < rows.length; i++) {
    const r = xr.nth(i);
    await r.getByRole("radio", { name: rows[i].s === "EU" ? "EU" : rows[i].s === "K" ? "Kandidat" : "Nein", exact: true }).click();
    if (rows[i].c) await r.locator("input").fill(rows[i].c);
  }
  await click("button", "Auswerten");
  await expect(page.locator(".mapx .score").textContent().then((s) => s === `${rows.length} von ${rows.length}`), "Arbeitsblatt volle Punktzahl");
  return click("button", "Nächster Schritt");
}

await page.locator(".pill.wide").click();
for (let n = 0; n < 40; n++) {
  if (!(await page.locator(".stepbar").count())) { log("Ende, Ansicht:", (await page.locator("main").innerText()).slice(0, 300).replace(/\n/g, " | ")); break; }
  await page.waitForSelector(".tables, .faces, .write, .llist, .mapx, .quiz, .done");
  const s = await stepName();
  log("Schritt:", s);
  if (await page.locator(".tables").count()) await table();
  else if (await page.locator(".faces").count()) await click("button", "Überspringen");
  else if (await page.locator(".write").count()) {
    await page.getByLabel("Deine Antwort").fill("Befürworter: kaum Einfluss auf die Regierungsbildung, Hinterzimmer. Kein Initiativrecht. Kritiker: absolute Mehrheit nötig, Gesetzgebung mit dem Ministerrat. Fazit: teilweise.");
    await click("button", "Mit Lösung vergleichen");
    await expect(page.locator(".wres .score").textContent().then((s) => s === "5 von 5"), "Schreibaufgabe 5 von 5");
    await click("button", "Nächster Schritt");
  } else if (await page.locator(".llist").count()) await click("button", "Gelesen, nächster Schritt");
  else if (await page.locator(".mapx").count()) await mapx();
  else if (await page.locator(".quiz, .done").count()) await quiz();
  else { errors.push("unbekannte Ansicht bei " + s); break; }
}
const done = await page.locator(".ptop .muted .num").textContent();
log("Lernpfad:", done);
log("offen:", await page.evaluate(() => { const d = JSON.parse(localStorage.getItem("eu-path") || "{}"); return window.__EU.STEPS.filter((x) => !d[x.id]).map((x) => x.id + " " + x.n).join(", "); }));
await expect(Promise.resolve(done.startsWith("26 von 27")), "26 von 27 Schritten (Gesichter übersprungen)");
const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await expect(Promise.resolve(over <= 0), "kein horizontaler Überlauf");
await browser.close();
log(errors.length ? "FEHLER:\n" + errors.join("\n") : "alles grün");
process.exit(errors.length ? 1 : 0);
