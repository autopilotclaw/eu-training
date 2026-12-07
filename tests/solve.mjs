// Gemeinsamer Tabellen-Löser für play.mjs und focus.mjs
// Löst eine Tabellen-Ansicht (auch nur eine Spalte/Zeile). Gibt zurück, ob alles richtig war.
export async function solveTable(page, { bn, view, tb, expect, wrongFirst = true }) {
  const fk = await page.locator(".tables").getAttribute("data-focus");
  const m = /^([cr])(\d+)$/.exec(fk || "");
  // Gruppe/"Meine Fehler" (Kandidaten): welche Felder es gibt, steht in der Tabelle selbst
  const vis = view !== "Schreiben" && /^(g\d+|w)$/.test(fk || "")
    ? new Set(await page.locator("td.cell[data-r]").evaluateAll((a) => a.map((e) => e.dataset.r + "_" + e.dataset.c)))
    : null;
  const inF = (x) => (vis ? vis.has(x[1] + "_" + x[2]) : !m || (m[1] === "c" ? x[2] === +m[2] : x[1] === +m[2]));
  const items = tb.items.filter(inF);
  const n = items.length;
  if (view === "Schreiben") {
    const cells = new Map();
    for (const x of items) { const k = x[1] + "_" + x[2]; cells.set(k, [...(cells.get(k) || []), x[0]]); }
    for (const [k, t] of cells) { const [r, c] = k.split("_").map(Number);
      await page.getByLabel(`${tb.rows[r]} · ${tb.cols[c]}`, { exact: true }).fill(t.join(", ")); }
    await page.getByRole("button", { name: "Auswerten", exact: true }).click();
    await expect(page.locator(".tray .score").textContent().then((s) => s === `${n} von ${n}`), `Schreiben ${tb.name} ${fk || "ganz"} ${n} von ${n}`);
    return n;
  }
  await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith(`0 von ${n}`)), `Zähler 0 von ${n} (${tb.name} ${fk || "ganz"})`);
  let first = wrongFirst;
  for (let i = 0; i < n; i++) {
    const txt = await page.locator(".tray .chip.big").textContent();
    const it = items.find((x) => x[0] === txt);
    if (!it) { await expect(Promise.resolve(false), `Begriff außerhalb der Auswahl: ${txt}`); return 0; }
    const cell = page.locator(`td.cell[data-r="${it[1]}"][data-c="${it[2]}"]`);
    if (first && view === "Üben") {
      const rowF = m && m[1] === "r";
      const wr = rowF ? it[1] : (it[1] + 1) % tb.rows.length, wc = rowF ? (it[2] + 1) % tb.cols.length : it[2];
      await page.locator(`td.cell[data-r="${wr}"][data-c="${wc}"]`).click();
      await expect(page.locator(".tray .cnt").textContent().then((s) => s.startsWith("0 von")), "falsches Feld zählt nicht");
      await expect(page.locator(".hintline").isVisible(), "Hinweis zeigt richtiges Feld");
    }
    if (first && bn === "chromium") {
      // Zielfeld mittig in den freien Bereich (nicht unter der Ablage, nicht in der Auto-Scroll-Zone)
      await cell.evaluate((e) => {
        e.scrollIntoView({ block: "center", inline: "center" });
        const t = document.querySelector(".tables .tray");
        const fixed = t && getComputedStyle(t).position === "fixed";
        const top = t && !fixed ? t.getBoundingClientRect().bottom : 0;
        const bottom = fixed ? t.getBoundingClientRect().top : innerHeight;
        const r = e.getBoundingClientRect();
        scrollBy(0, r.top + r.height / 2 - (top + bottom) / 2);
      });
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
    await page.getByRole("button", { name: "Auswerten", exact: true }).click();
    await expect(page.locator(".tray .score").textContent().then((s) => s === `${n} von ${n}`), `Prüfung ${tb.name} ${fk || "ganz"} ${n} von ${n}`);
  } else await expect(page.locator(".trayend .done1 b").isVisible(), "Üben komplett");
  return n;
}

