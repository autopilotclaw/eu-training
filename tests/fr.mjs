// Hauptseite → Französisch: jeder Üben-Modus einmal komplett, dazu Komplette Aufgabe, Check, Lernzettel, Schreiben, neue Prüfung.
import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";
import { solveTable } from "./solve.mjs";
const URL = process.env.URL || "http://localhost:5173/";
const [bn = "webkit", w = "390", scheme = "light"] = process.argv.slice(2);
const FR = JSON.parse(readFileSync(new globalThis.URL("../src/exams/fr-u2.json", import.meta.url)));
const shots = process.env.SHOTS;

const browser = await (bn === "webkit" ? webkit : chromium).launch();
const ctx = await browser.newContext({ viewport: { width: +w, height: +w < 500 ? 844 : 900 }, colorScheme: scheme, hasTouch: +w < 500 });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => d.accept());
const log = (...a) => console.log(`[${bn}-${w}-${scheme}]`, ...a);
const expect = async (cond, msg) => { if (!(await cond)) { errors.push("FAIL: " + msg); log("FAIL", msg); } };
const shot = async (n) => shots && page.screenshot({ path: `${shots}/${n}-${bn}-${w}-${scheme}.png`, fullPage: true });
const noOverflow = async (where) => expect(page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `kein waagrechtes Scrollen: ${where}`);

// Alle Karten nach id
const CARDS = new Map();
for (const m of Object.values(FR.modes)) for (const c of m.cards || []) CARDS.set(c.id, c);
for (const v of FR.modes.vocab.vocab) {
  CARDS.set("fr:" + v.fr, { choose: { ans: v.de }, type: [{ ans: v.de }] });
  CARDS.set("de:" + v.fr, { choose: { ans: v.fr }, type: [{ ans: v.fr }] });
}

const opt = (t) => page.locator(".drill .opts .opt", { hasText: t }).filter({ has: page.locator(`span:text-is(${JSON.stringify(t)})`) }).first();

/** Spielt die offene Übung bis zum Ende. Erste Karte absichtlich falsch (nur im Üben-Modus). */
async function playDrill(name, exam = false) {
  let wrongFirst = !exam, n = 0;
  for (let guard = 0; guard < 400; guard++) {
    if (await page.locator(".drill .done").isVisible()) break;
    const id = await page.locator(".dcard").getAttribute("data-card");
    const c = CARDS.get(id);
    if (!c) { await expect(Promise.resolve(false), `${name}: Karte ${id} unbekannt`); return; }
    const wrong = wrongFirst;
    const chooseOpen = (await page.locator(".drill .opts .opt").count()) > 0 && (await page.locator('.drill .opts .opt[aria-disabled="false"]').count()) > 0;
    if (chooseOpen) {
      if (wrong) {
        const all = await page.locator(".drill .opts .opt span").allTextContents();
        await opt(all.find((x) => x !== c.choose.ans)).click();
      } else await opt(c.choose.ans).click();
    }
    const inputs = page.locator(".dtype input:not([readonly])");
    if (await inputs.count()) {
      const k = await inputs.count();
      for (let i = 0; i < k; i++) await inputs.nth(i).fill(wrong ? "zzz" : c.type[i].ans);
      await page.getByRole("button", { name: "Prüfen", exact: true }).click();
    }
    if (!exam) {
      await expect(page.locator(wrong ? ".fb .no" : ".fb .ok").first().isVisible(), `${name}: ${wrong ? "falsch" : "richtig"} erkannt (${id})`);
      if (wrong && c.why) await expect(page.locator(".fb .mnemo").isVisible(), `${name}: Erklärung bei Fehler`);
      if (wrong) await shot(`fr-wrong-${name.replace(/\W/g, "")}`);
      await page.locator(".dnext").click();
    }
    wrongFirst = false;
    n++;
  }
  const big = await page.locator(".drill .done .big").textContent();
  log(`  ${name}: ${n} Karten, Ergebnis ${big}`);
  return big;
}

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();

// ---------- Hauptseite ----------
await page.getByRole("heading", { name: "Prüfungen lernen" }).waitFor();
await expect(page.locator(".ecard.hero .etopic").textContent().then((t) => t.includes("Unité 2")), "Französisch ist oben als nächste Prüfung");
await expect(page.locator(".past").textContent().then((t) => t.includes("Sozialkunde")), "EU steht unter Vorbei");
await noOverflow("Hauptseite");
await shot("home");
// neue Prüfung
await page.getByRole("button", { name: "Neue Prüfung hinzufügen" }).click();
await page.getByLabel("Name").fill("Unit 4");
await page.getByLabel("Fach").fill("Englisch");
await page.getByLabel("Datum").fill("2027-01-20");
await shot("home-add");
await page.getByRole("button", { name: "Hinzufügen", exact: true }).click();
await expect(page.locator(".ecard", { hasText: "Englisch" }).isVisible(), "neue Prüfung erscheint");
await page.locator(".ecard", { hasText: "Englisch" }).click();
await expect(page.getByText("Inhalte kommen noch").first().isVisible(), "leere Prüfung zeigt Hinweis");
await page.getByRole("button", { name: "Prüfung entfernen" }).click();
await page.getByRole("heading", { name: "Prüfungen lernen" }).waitFor();
await expect(page.locator(".ecard", { hasText: "Englisch" }).count().then((n) => n === 0), "neue Prüfung entfernt");

// ---------- Französisch ----------
await page.locator(".ecard.hero").click();
await page.locator(".ehead h1").waitFor();
await expect(page.locator(".weakbox li").count().then((n) => n === 5), "5 Schwächen im Lernpfad");
await expect(page.locator(".foot").isVisible(), "Löschen-Knopf auf der Tab-Seite");
await noOverflow("Lernpfad");
await shot("fr-path");

const tab = (t) => page.getByRole("radio", { name: t, exact: true }).click();
const back = () => page.locator(".mback .link").click();

await tab("Üben");
await noOverflow("Üben");
const items = FR.practice.flatMap((g) => g.items);
let reloaded = false;
for (const it of items) {
  await page.locator(".pmenu .srow", { hasText: it.label }).first().click();
  if (!reloaded && it.route.kind === "drill") {
    reloaded = true;
    await page.reload();
    await expect(page.locator(".dcard").isVisible(), "Neuladen bleibt in der Übung");
    await page.goBack();
    await expect(page.locator(".pmenu").isVisible(), "Zurück führt zur Üben-Liste");
    await page.goForward();
    await page.locator(".dcard").waitFor();
  }
  if (it.route.kind === "drill") {
    if (it.v === "listen") {
      await page.locator(".listen .pill, .vnote").first().waitFor();
      const v = await page.locator(".listen .pill").count();
      const note = await page.locator(".vnote").count();
      log(`  Hören: ${v ? "Stimme da" : note ? "Hinweis ohne Stimme" : "??"}`);
      await expect(Promise.resolve(v > 0 || note > 0), "Hören: Anhören-Knopf oder Hinweis");
    }
    if (it.v === "vocab") {
      await playDrill("Vokabeln fr→de");
      await page.getByRole("radio", { name: "de → fr" }).click();
      await page.getByRole("radio", { name: "Schreiben" }).click();
      await playDrill("Vokabeln de→fr schreiben");
      await expect(page.getByRole("button", { name: /^Meine Fehler/ }).first().isEnabled(), "Meine Fehler hat Einträge");
    } else await playDrill(it.label);
    await shot(`fr-done-${it.v}`);
  } else if (it.route.kind === "table") {
    const tb = FR.tables[0];
    await noOverflow("Auslöser-Tabelle");
    await shot("fr-table");
    await solveTable(page, { bn, view: "Üben", tb, expect });
    log("  Auslöser sortiert");
  } else if (it.route.kind === "write") {
    await page.locator(".tarea textarea").fill(
      "Bonjour, merci d'être là ! Est-ce que tu as déjà fait un stage ? Est-ce que tu aimes ton travail ? " +
        "Je voudrais que mon travail soit intéressant. Je suis content que mes parents me fassent confiance. " +
        "Si j'avais beaucoup d'argent, je voyagerais. Quand je travaille en équipe, ça me rend heureux. " +
        "Quand quelqu'un est en retard, ça m'énerve. J'ai peur de rater mon examen. Merci pour l'interview, bonne chance !",
    );
    await page.getByRole("button", { name: /^Mit Lösung vergleichen/ }).click();
    const sc = await page.locator(".wres .score").textContent();
    const n = await page.locator(".wres .crow").count();
    await expect(Promise.resolve(sc === `${n} von ${n}`), `Interview-Check alles grün (${sc})`);
    await page.locator(".tarea textarea").fill("Bonjour ! Quand mon frère prend mes affaires, ça m'est rend triste. Je pense que c'est vous qui soyez là pour moi. Merci pour l'interview et bonne chance pour la suite !");
    await page.getByRole("button", { name: "Nochmal prüfen" }).click();
    await expect(page.locator(".crow small.bad").count().then((k) => k === 2), "Fallen m'est rend und soyez erkannt");
    await shot("fr-write");
  }
  await back();
}

await expect(page.locator(".foot").count().then((n) => n === 1), "Löschen-Knopf auf der Üben-Liste");
// Üben zählt für den Lernpfad
await tab("Lernpfad");
await expect(page.locator(".ptop .muted .num").first().textContent().then((t) => !t.startsWith("0 von")), "Üben hakt passende Lernpfad-Schritte ab");

// ---------- Komplette Aufgabe im Lernpfad ----------
await tab("Lernpfad");
await page.locator(".srow", { hasText: "Komplette Aufgabe" }).first().click();
await expect(page.locator(".stepbar .sb b").textContent().then((t) => t === "Komplette Aufgabe"), "Lernpfad öffnet Komplette Aufgabe");
const big = await playDrill("Komplette Aufgabe Subjonctif", true);
await expect(Promise.resolve(/^(\d+) von \1$/.test(big)), "Komplette Aufgabe voll richtig");
await expect(page.getByText("Bestanden.").isVisible(), "Bestanden");
await shot("fr-exam-done");
await page.getByRole("button", { name: "Nächster Schritt" }).click();
await expect(page.locator(".stepbar .sb b").textContent().then((t) => t === "Auslöser ansehen"), "weiter zum nächsten Block");
await page.locator(".stepbar .link").first().click();
await expect(page.locator(".psec").first().locator(".dot.on").count().then((n) => n >= 1), "Haken im Lernpfad");

// ---------- Check ----------
await tab("Check");
const r = page.locator(".ckrow input[type=range]").first();
await r.focus();
await r.press("End");
await expect(page.locator(".ckbox.on").count().then((n) => n === 1), "100 % setzt den grünen Haken");
await page.locator(".ckbox").nth(1).click();
await expect(page.locator(".ckbox.on").count().then((n) => n === 2), "Haken per Tipp");
await noOverflow("Check");
await shot("fr-check");

// ---------- Lernzettel ----------
await tab("Lernzettel");
await expect(page.locator(".sheet").count().then((n) => n === FR.topics.length + 1), "alle Themen im Lernzettel");
await noOverflow("Lernzettel");
await shot("fr-sheet");

// ---------- getrennter Speicher ----------
const keys = await page.evaluate(() => Object.keys(localStorage));
await expect(Promise.resolve(keys.length > 0 && keys.every((k) => k.startsWith("fr-u2-") || k.startsWith("pl-"))), `nur fr-u2-Schlüssel: ${keys.join(",")}`);
await page.locator(".ehead .back").click();
await expect(page.locator(".ecard.hero .ring-t").textContent().then((t) => t !== "0%"), "Fortschritt auf der Hauptseite");

await browser.close();
if (errors.length) {
  console.log(errors.join("\n"));
  process.exit(1);
}
log("ok");
