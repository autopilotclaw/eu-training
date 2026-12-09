import { sk } from "../exams";
import { useState } from "react";
import type { KTable } from "../data";
import { lev, norm, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Reset } from "../components/Icons";

export type KStage = "a" | "b";
type J = "ok" | "typo" | "no";

// Tolerant: Groß/Klein und Akzente egal, erlaubte andere Schreibweisen, 1 Tippfehler ab 4 Buchstaben.
// Kürzel müssen genau stimmen (bei 2 Buchstaben wäre 1 Tippfehler schon ein anderes Land).
export function judge(input: string, want: string, alts: string[] = [], typo = true): J {
  const v = norm(input);
  if (!v) return "no";
  const all = [want, ...alts].map(norm);
  if (all.includes(v)) return "ok";
  if (typo && all.some((w) => w.length >= 4 && lev(v, w) <= 1)) return "typo";
  return "no";
}

const ROWS_B = 9;
const emptyB = () => Array.from({ length: ROWS_B }, () => ["", "", ""]);

export function KandWrite({
  kt,
  stage,
  onStage,
  inF,
  finish,
  record,
  after,
}: {
  kt: KTable;
  stage: KStage;
  onStage: (s: KStage) => void;
  inF: (r: number, c: number) => boolean;
  finish: (ok: number, passed: boolean, of?: number) => void;
  record: (bad: Set<number>, round?: Set<number>) => void;
  after: React.ReactNode;
}) {
  const code = (r: number) => kt.items.find((x) => x[1] === r && x[2] === 0)![0];
  const cap = (r: number) => kt.items.find((x) => x[1] === r && x[2] === 1)![0];
  const want = (r: number, c: number) => (c === 0 ? code(r) : cap(r));
  const check = (v: string, r: number, c: number) => (c === 0 ? judge(v, code(r), [], false) : judge(v, cap(r), kt.alt[cap(r)]));

  const [a, setA] = useStored<Record<string, string>>(sk("kwrite-a"), {});
  const [b, setB] = useStored<string[][]>(sk("kwrite-b"), emptyB());
  const [graded, setGraded] = useState(false);
  const [undo, setUndo] = useState<{ a: Record<string, string>; b: string[][] } | null>(null);

  // ---------- Stufe a: Länder stehen da ----------
  const fields: [number, number][] = [];
  kt.rows.forEach((_, r) => [0, 1].forEach((c) => inF(r, c) && fields.push([r, c])));
  const resA = fields.map(([r, c]) => ({ r, c, j: check(a[r + "_" + c] || "", r, c) }));

  // ---------- Stufe b: alles aus dem Kopf, zugeordnet über das eingetippte Land ----------
  const matchB = () => {
    const used = new Set<number>();
    const hit: (null | { r: number; land: J })[] = b.map(() => null);
    for (const pass of ["ok", "typo"] as const)
      b.forEach((row, i) => {
        if (hit[i] || !row[0].trim()) return;
        const r = kt.rows.findIndex((L, k) => !used.has(k) && judge(row[0], L, kt.alt[L]) === pass);
        if (r >= 0) {
          used.add(r);
          hit[i] = { r, land: pass };
        }
      });
    return hit.map((h, i) => (h ? { ...h, k: check(b[i][1], h.r, 0), h: check(b[i][2], h.r, 1) } : null));
  };
  const resB = matchB();
  const missing = kt.rows.filter((_, r) => !resB.some((x) => x?.r === r));

  const n = stage === "a" ? fields.length : ROWS_B * 3;
  const filled = stage === "a" ? fields.filter(([r, c]) => (a[r + "_" + c] || "").trim()).length : b.flat().filter((v) => v.trim()).length;
  const got =
    stage === "a"
      ? resA.filter((x) => x.j !== "no").length
      : resB.reduce((s, x) => s + (x ? 1 + (x.k !== "no" ? 1 : 0) + (x.h !== "no" ? 1 : 0) : 0), 0);

  const grade = () => {
    const bad = new Set<number>();
    if (stage === "a") resA.forEach((x) => x.j === "no" && bad.add(x.r));
    else {
      missing.forEach((L) => bad.add(kt.rows.indexOf(L)));
      resB.forEach((x) => x && (x.k === "no" || x.h === "no") && bad.add(x.r));
    }
    // Stufe b fragt immer alle 9 Länder ab, Stufe a nur die Auswahl
    record(bad, stage === "b" ? new Set(kt.rows.map((_, r) => r)) : undefined);
    setGraded(true);
    finish(got, got === n, n);
    scrollTo({ top: 0 });
  };
  const wrongAgain = () => {
    if (stage === "a") setA((m) => Object.fromEntries(Object.entries(m).filter(([k]) => resA.find((x) => x.r + "_" + x.c === k)?.j !== "no")));
    else
      setB((rows) =>
        rows.map((row, i) => {
          const x = resB[i];
          if (!x) return ["", "", ""];
          return [row[0], x.k === "no" ? "" : row[1], x.h === "no" ? "" : row[2]];
        }),
      );
    setGraded(false);
  };
  const resetNow = () => {
    setUndo({ a, b });
    if (stage === "a") setA((m) => Object.fromEntries(Object.entries(m).filter(([k]) => !fields.some(([r, c]) => r + "_" + c === k))));
    else setB(emptyB());
    setGraded(false);
  };
  const typed = () => undo && setUndo(null);
  const onEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || graded) return;
    e.preventDefault();
    const all = [...document.querySelectorAll<HTMLInputElement>(".kw input.kin")];
    const next = all[all.indexOf(e.currentTarget) + 1];
    if (next) next.focus();
    else {
      e.currentTarget.blur();
      grade();
    }
  };
  const keyProps = (last: boolean) => ({ onKeyDown: onEnter, enterKeyHint: (last ? "done" : "next") as "done" | "next" });
  // Warum eine Zeile in Stufe b nicht zählt
  const whyNot = (land: string) => {
    if (norm(land).includes("kosovo")) return kt.note;
    const L = kt.rows.find((x) => judge(land, x, kt.alt[x]) !== "no");
    return L ? `${L} steht schon in einer anderen Zeile` : "Kein Beitrittskandidat";
  };

  // Rückmeldung unter einem Feld
  const fb = (id: string, j: J, right: string, val: string) =>
    !graded ? null : j === "ok" ? null : j === "typo" ? (
      <span className="kf typo" id={id}>
        Richtig geschrieben: {right}
      </span>
    ) : (
      <span className="kf no" id={id}>
        {val.trim() ? "Richtig" : "Fehlt"}: {right}
        {right === cap(kt.rows.indexOf("Türkei")) && val.trim() && <span className="kf-note">{kt.trap}</span>}
      </span>
    );
  const cls = (j: J) => (graded ? (j === "no" ? "is-no" : "is-ok") : "");

  return (
    <div className="kw">
      <Seg
        label="Stufe"
        className="kstage"
        size="sm"
        options={[
          { v: "a", label: "Hauptstädte" },
          { v: "b", label: "Alles aus dem Kopf" },
        ]}
        value={stage}
        onChange={(v) => {
          setGraded(false);
          setUndo(null);
          onStage(v as KStage);
        }}
      />
      <Glass className="tray">
        <div className="trayrow">
          {graded ? (
            <div className="score num" role="status">
              {got} von {n}
            </div>
          ) : (
            <span className="mini kcount">
              {filled} von {n} ausgefüllt
            </span>
          )}
          <span className="tacts">
            {undo ? (
              <button type="button" className="link" onClick={() => (setA(undo.a), setB(undo.b), setUndo(null))}>
                Rückgängig
              </button>
            ) : (
              <button type="button" className="link treset" onClick={resetNow}>
                <Reset size={15} />
                Neu starten
              </button>
            )}
          </span>
        </div>
        {!graded ? (
          <>
            <p className="mini top">
              {stage === "a"
                ? "Tipp zu jedem Land Kürzel und Hauptstadt. Groß und klein ist egal, ein Tippfehler auch. Enter springt ins nächste Feld."
                : "Alle 9 Kandidaten aus dem Kopf: Land, Kürzel, Hauptstadt. Reihenfolge egal. Enter springt ins nächste Feld."}
            </p>
          </>
        ) : (
          <>
            <p className="mini">
              {got === n
                ? "Alles richtig."
                : stage === "b" && missing.length
                  ? `Fehlt noch: ${missing.join(", ")}.`
                  : "Rot ist falsch, die richtige Lösung steht darunter."}
            </p>
            <div className="btns">
              {got < n && (
                <button type="button" className="pill" onClick={wrongAgain}>
                  Falsche nochmal
                </button>
              )}
              {got === n && after}
              <button type="button" className="link" onClick={() => setGraded(false)}>
                Antworten bearbeiten
              </button>
            </div>
          </>
        )}
      </Glass>

      {stage === "a" ? (
        <div className="tscroll gl">
          <table className="grid g2 kgrid">
            <thead>
              <tr>
                <th className="rh" scope="col">
                  {kt.corner}
                </th>
                {kt.cols.map((c, ci) => (fields.some((x) => x[1] === ci) ? <th key={c}>{c}</th> : null))}
              </tr>
            </thead>
            <tbody>
              {kt.groups.map((g) => {
                const rows = kt.rows.map((L, r) => ({ L, r })).filter((x) => x.r >= g.from && x.r < g.to && fields.some((y) => y[0] === x.r));
                if (!rows.length) return null;
                return [
                  <tr className="grp" key={"g" + g.label}>
                    <th colSpan={3} scope="rowgroup">
                      {g.label} ({g.to - g.from})
                    </th>
                  </tr>,
                  ...rows.map(({ L, r }) => (
                    <tr key={L}>
                      <th className="rh" scope="row">
                        {L}
                      </th>
                      {[0, 1].map((c) => {
                        if (!fields.some((x) => x[0] === r && x[1] === c)) return null;
                        const k = r + "_" + c;
                        const v = a[k] || "";
                        const j = resA.find((x) => x.r === r && x.c === c)!.j;
                        return (
                          <td key={c} className={`kcell kc${c}`}>
                            <input
                              className={`kin ${c === 0 ? "code" : ""} ${cls(j)}`}
                              aria-label={`${L} · ${kt.cols[c]}`}
                              aria-describedby={graded && j !== "ok" ? "kf-" + k : undefined}
                              {...keyProps(fields[fields.length - 1][0] === r && fields[fields.length - 1][1] === c)}
                              value={v}
                              readOnly={graded}
                              autoCapitalize={c === 0 ? "characters" : "words"}
                              autoComplete="off"
                              autoCorrect="off"
                              spellCheck={false}
                              onChange={(e) => {
                                typed();
                                setA((m) => ({ ...m, [k]: e.target.value }));
                              }}
                            />
                            {fb("kf-" + k, j, want(r, c), v)}
                          </td>
                        );
                      })}
                    </tr>
                  )),
                ];
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Glass className="kb">
          <div className="kbrow kbhead" aria-hidden="true">
            <span>Land</span>
            <span>Kürzel</span>
            <span>Hauptstadt</span>
          </div>
          {b.map((row, i) => {
            const x = resB[i];
            const land: J = x ? x.land : "no";
            // leere Zeile nach dem Auswerten neutral lassen, die fehlenden Länder stehen oben
            const blank = !row.some((v) => v.trim());
            return (
              <div className={`kbrow ${graded && blank ? "blank" : ""}`} key={i}>
                {[0, 1, 2].map((c) => {
                  const j: J = !x ? "no" : c === 0 ? x.land : c === 1 ? x.k : x.h;
                  const right = x ? (c === 0 ? kt.rows[x.r] : want(x.r, c - 1)) : "";
                  return (
                    <label key={c} className={`kbf f${c}`}>
                      <input
                        className={`kin ${c === 1 ? "code" : ""} ${graded && !blank ? cls(c === 0 ? land : j) : ""}`}
                        aria-label={`Zeile ${i + 1} · ${["Land", "Kürzel", "Hauptstadt"][c]}`}
                        aria-describedby={graded && !blank ? `kfb-${i}-${c}` : undefined}
                        {...keyProps(i === ROWS_B - 1 && c === 2)}
                        placeholder={["Land", "Kürzel", "Hauptstadt"][c]}
                        value={row[c]}
                        readOnly={graded}
                        autoCapitalize={c === 1 ? "characters" : "words"}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        onChange={(e) => {
                          typed();
                          const v = e.target.value;
                          setB((rows) => rows.map((rw, k) => (k === i ? rw.map((y, m) => (m === c ? v : y)) : rw)));
                        }}
                      />
                      {graded && x && fb(`kfb-${i}-${c}`, j, right, row[c])}
                      {graded && !x && !blank && c === 0 && (
                        <span className="kf no" id={`kfb-${i}-0`}>
                          {row[0].trim() ? whyNot(row[0]) : "Land fehlt"}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            );
          })}
        </Glass>
      )}
      {!graded && (
        <div className="kbar">
          <button type="button" className="pill" onClick={grade}>
            Auswerten
          </button>
        </div>
      )}
    </div>
  );
}
