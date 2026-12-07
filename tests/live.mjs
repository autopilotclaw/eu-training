// Smoke-Test der Live-Seite (kein __EU im Build): lädt, Navigation geht, keine Fehler
import { webkit, chromium } from "playwright";
const URL = process.env.URL || "https://autopilotclaw.github.io/eu-training/";
const errors = [];
for (const bt of [webkit, chromium]) {
  const b = await bt.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(URL); await p.getByText(/^Prüfung (heute|morgen|in \d+ Tagen|am Dienstag)$/).waitFor();
  await p.getByRole("radio", { name: "Länder" }).click(); await p.locator(".opt").first().waitFor();
  await p.getByRole("radio", { name: "EU-Organe" }).click(); await p.getByRole("radio", { name: "Tabellen" }).click(); await p.locator(".tray .chip.big").waitFor(); await p.getByRole("button", { name: "Neu starten", exact: true }).waitFor({ timeout: 5000 });
  await b.close();
}
console.log(errors.length ? errors.join("\n") : "live: alles grün");
