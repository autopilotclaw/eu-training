import { sk } from "../exams";
import { useState } from "react";
import { ALT, MAPC, type MapRow } from "../data";
import { lev, norm, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Check, Cross } from "../components/Icons";
import type { StepCtx } from "../App";

type Ans = { s?: "EU" | "K" | "N"; c?: string };

const isRight = (x: MapRow, a: Ans) => {
  const sOk = a.s === x.s;
  const cOk =
    x.s === "N" || (!!a.c && ([x.c!, ...(ALT[x.c!] || [])].map(norm).includes(norm(a.c)) || lev(norm(a.c), norm(x.c!)) <= 1));
  return sOk && cOk;
};
const answered = (x: MapRow, a: Ans | undefined) => !!a?.s && (a.s === "N" || !!a.c?.trim() || x.s === "N");

export function MapExam({ step }: { step: StepCtx }) {
  // Antworten überleben Neuladen und Wechsel in andere Bereiche
  const [ans, setAns] = useStored<Record<number, Ans>>(sk("map"), {});
  const [graded, setGraded] = useStored(sk("map-graded"), false);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const filled = MAPC.filter((x, i) => answered(x, ans[i])).length;
  const ok = graded ? MAPC.filter((x, i) => isRight(x, ans[i] || {})).length : 0;
  const wrongCount = MAPC.length - ok;

  const grade = () => {
    const empty = MAPC.length - filled;
    if (empty && !confirm(`${empty} ${empty === 1 ? "Land ist" : "Länder sind"} noch leer. Trotzdem auswerten?`)) return;
    const got = MAPC.filter((x, i) => isRight(x, ans[i] || {})).length;
    setGraded(true);
    setOnlyWrong(false);
    step.onScore(got, MAPC.length, got >= Math.ceil(MAPC.length * 0.9));
    scrollTo({ top: 0 });
  };

  const rows = MAPC.map((x, i) => {
    const a = ans[i] || {};
    const good = graded && isRight(x, a);
    if (graded && onlyWrong && good) return null;
    const cls = graded ? (good ? "good" : "bad") : "";
    const sol =
      graded && !good
        ? `Richtig: ${x.s === "EU" ? "EU-Mitglied" : x.s === "K" ? "Beitrittskandidat" : "nicht in der EU, kein Kandidat"}${
            x.c ? ", Hauptstadt " + x.c : ""
          }${x.note ? " (" + x.note + ")" : ""}`
        : "";
    return (
      <div className={`xrow ${cls}`} key={x.a}>
        <span className="nm">
          {x.a}
          {cls === "good" && <Check size={15} className="y" title="richtig" />}
          {cls === "bad" && <Cross size={15} className="n" title="falsch" />}
        </span>
        <Seg
          label={`Status von ${x.a}`}
          size="sm"
          className="tri"
          disabled={graded}
          options={[
            { v: "EU", label: "EU" },
            { v: "K", label: "Kandidat" },
            { v: "N", label: "Nein" },
          ]}
          value={(a.s || "") as "EU"}
          onChange={(v) => setAns((m) => ({ ...m, [i]: { ...m[i], s: v } }))}
        />
        <input
          aria-label={`Hauptstadt von ${x.a}`}
          className={a.s === "N" ? "dim" : ""}
          value={a.c || ""}
          placeholder={a.s === "N" ? "keine Hauptstadt nötig" : "Hauptstadt"}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          readOnly={graded}
          onChange={(e) => setAns((m) => ({ ...m, [i]: { ...m[i], c: e.target.value } }))}
        />
        {sol && <span className="sol">{sol}</span>}
      </div>
    );
  });

  return (
    <div className="mapx">
      <Glass className="task">
        <b>Aufgabe wie auf dem Arbeitsblatt</b>
        <p>
          Entscheide für jedes Land: EU-Mitglied, anerkannter Beitrittskandidat oder nichts davon. Bei EU-Ländern und Kandidaten schreibst du die
          Hauptstadt dazu.
        </p>
      </Glass>
      {graded && (
        <>
          <div className="score num">
            {ok} von {MAPC.length}
          </div>
          <p className="mini">{ok >= Math.ceil(MAPC.length * 0.9) ? "Bestanden. Ab 90 Prozent gibt es den Haken." : "Ab 90 Prozent gibt es den Haken im Lernpfad."}</p>
          <div className="btns">
            {wrongCount > 0 && (
              <button
                type="button"
                className="pill"
                onClick={() => {
                  // Richtige bleiben stehen, nur die falschen werden geleert
                  setAns((m) => {
                    const n: Record<number, Ans> = {};
                    MAPC.forEach((x, i) => {
                      if (isRight(x, m[i] || {})) n[i] = m[i];
                    });
                    return n;
                  });
                  setGraded(false);
                  setOnlyWrong(false);
                }}
              >
                Fehler nochmal
              </button>
            )}
            {step.active && (
              <button type="button" className="pill sec" onClick={step.onNext}>
                Nächster Schritt
              </button>
            )}
            <button
              type="button"
              className="link"
              onClick={() => {
                if (confirm("Alles leeren und von vorn anfangen?")) {
                  setAns({});
                  setGraded(false);
                }
              }}
            >
              Ganz von vorn
            </button>
          </div>
          {wrongCount > 0 && (
            <Seg
              label="Anzeigen"
              size="sm"
              className="filter"
              options={[
                { v: "all", label: "Alle" },
                { v: "wrong", label: `Nur Fehler (${wrongCount})` },
              ]}
              value={onlyWrong ? "wrong" : "all"}
              onChange={(v) => setOnlyWrong(v === "wrong")}
            />
          )}
        </>
      )}
      <Glass className="list xbox">{rows}</Glass>
      {!graded && (
        <div className="stickybar">
          <span className="cnt num">
            {filled} von {MAPC.length} beantwortet
          </span>
          <button type="button" className="pill" onClick={grade}>
            Auswerten
          </button>
        </div>
      )}
    </div>
  );
}
