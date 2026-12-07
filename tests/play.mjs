// Spielt den kompletten Lernpfad (alle 24 Schritte, alle Modi) einmal durch.
import { chromium, webkit } from "playwright";
const URL = process.env.URL || "http://localhost:5173/";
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
  // Handy + große Tabelle: immer nur eine Spalte sichtbar, per Chip wählen
  const pick = async (c) => { if (await page.locator(".colpick").count()) await page.locator(".colpick [role=radio]").nth(c).click(); };
  const tb = await page.evaluate((n) => window.__EU.TABLES.find((t) => t.name === n), tname);
  if (view === "Ansehen") return click("button", "Gelesen, nächster Schritt");
  if (view === "Schreiben") {
    for (let c = 0; c < tb.cols.length; c++) for (let r = 0; r < tb.rows.length; r++) {
      if (r === 0) await pick(c);
      const t = tb.items.filter((x) => x[1] === r && x[2] === c).map((x) => x[0]).join(", ");
      await page.getByLabel(`${tb.rows[r]} · ${tb.cols[c]}`, { exact: true }).fill(t);
    }
    await click("button", "Auswerten");
    await expect(page.locator(".tray .score").textContent().then((s) => s === `${tb.items.length} von ${tb.items.length}`), `Schreiben ${tname} volle Punktzahl`);
    return click("button", "Nächster Schritt");
  }
  // Üben / Prüfung: einmal falsch (nur Üben), einmal ziehen, Rest tippen
  let first = true;
  for (let i = 0; i < tb.items.length; i++) {
    const txt = await page.locator(".tray .chip.big").textContent();
    const it = tb.items.find((x) => x[0] === txt);
    await pick(it[2]);
    const cell = page.locator(`td.cell[data-r="${it[1]}"][data-c="${it[2]}"]`);
    if (first && view === "Üben") {
      const wrong = page.locator(`td.cell[data-r="${(it[1] + 1) % tb.rows.length}"][data-c="${it[2]}"]`);
      await wrong.click();
      await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith("0 von")), "falsches Feld zählt nicht");
      await expect(page.locator(".hintline").isVisible(), "Hinweis zeigt richtiges Feld");
    }
    if (first && bn === "chromium") {
      await cell.scrollIntoViewIfNeeded();
      const a = await page.locator(".tray .chip.big").boundingBox(), b = await cell.boundingBox();
      await page.mouse.move(a.x + 20, a.y + 20); await page.mouse.down();
      await page.mouse.move(a.x + 60, a.y + 60, { steps: 4 });
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
      await page.mouse.up();
      await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith("1 von")), "Ziehen mit der Maus legt ab");
    } else await cell.click();
    first = false;
  }
  if (view === "Prüfung") {
    await click("button", "Auswerten");
    await expect(page.locator(".tray .score").textContent().then((s) => s === `${tb.items.length} von ${tb.items.length}`), `Prüfung ${tname} volle Punktzahl`);
  } else await expect(page.getByText("Tabelle komplett.").isVisible(), "Üben komplett");
  return click("button", "Nächster Schritt");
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
await expect(Promise.resolve(done.startsWith("23 von 24")), "23 von 24 Schritten (Gesichter übersprungen)");
const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
await expect(Promise.resolve(over <= 0), "kein horizontaler Überlauf");
await browser.close();
log(errors.length ? "FEHLER:\n" + errors.join("\n") : "alles grün");
process.exit(errors.length ? 1 : 0);
