// Smoke-Test der Live-Seite (kein __EU im Build): Hauptseite, beide Prüfungen, keine Fehler
import { webkit, chromium } from "playwright";
const URL = process.env.URL || "https://autopilotclaw.github.io/pruefungen-lernen/";
const errors = [];
for (const bt of [webkit, chromium]) {
  const b = await bt.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(URL); await p.getByRole("heading", { name: "Prüfungen lernen" }).waitFor();
  const srow = (t) => p.locator(".pmenu .srow", { has: p.locator(".st", { hasText: new RegExp("^" + t) }) }).first();
  // Französisch
  await p.locator(".ecard", { hasText: "Französisch" }).click();
  await p.getByRole("radio", { name: "Üben", exact: true }).click();
  await srow("Vokabeln").click(); await p.locator(".drill .opt").first().waitFor();
  await p.locator(".mback .link").click(); await p.getByRole("radio", { name: "Lernzettel", exact: true }).click(); await p.locator(".sheet").nth(3).waitFor();
  // EU
  await p.locator(".ehead .back").click(); await p.locator(".prow", { hasText: "Sozialkunde" }).click();
  await p.getByRole("radio", { name: "Üben", exact: true }).click();
  await srow("EU-Städte").click(); await p.locator(".quiz .opt").first().waitFor();
  await p.locator(".mback .link").click(); await srow("Tabellen").click(); await p.locator(".tray .chip.big").waitFor();
  await b.close();
}
console.log(errors.length ? errors.join("\n") : "live: alles grün");
process.exit(errors.length ? 1 : 0);
