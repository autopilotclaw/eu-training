import { useState } from "react";
import { ALT, MAPC } from "../data";
import { lev, norm } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Check, Cross } from "../components/Icons";
import type { StepCtx } from "../App";

type Ans = { s?: "EU" | "K" | "N"; c?: string };

export function MapExam({ step }: { step: StepCtx }) {
  const [ans, setAns] = useState<Record<number, Ans>>({});
  const [graded, setGraded] = useState(false);

  let ok = 0;
  const rows = MAPC.map((x, i) => {
    const a = ans[i] || {};
    let cls = "",
      sol = "";
    if (graded) {
      const sOk = a.s === x.s;
      const cOk =
        x.s === "N" ||
        (!!a.c && ([x.c!, ...(ALT[x.c!] || [])].map(norm).includes(norm(a.c)) || lev(norm(a.c), norm(x.c!)) <= 1));
      const good = sOk && cOk;
      if (good) ok++;
      cls = good ? "good" : "bad";
      if (!good)
        sol = `Richtig: ${x.s === "EU" ? "EU-Mitglied" : x.s === "K" ? "Beitrittskandidat" : "nicht in der EU, kein Kandidat"}${
          x.c ? ", Hauptstadt " + x.c : ""
        }${x.note ? " (" + x.note + ")" : ""}`;
    }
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
          value={a.c || ""}
          placeholder="Hauptstadt (nur bei EU oder Kandidat)"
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
          <div className="btns">
            <button
              type="button"
              className="pill"
              onClick={() => {
                setAns({});
                setGraded(false);
              }}
            >
              Nochmal
            </button>
            {step.active && (
              <button type="button" className="pill sec" onClick={step.onNext}>
                Nächster Schritt
              </button>
            )}
          </div>
        </>
      )}
      <Glass className="list xbox">{rows}</Glass>
      {!graded && (
        <div className="btns">
          <button
            type="button"
            className="pill"
            onClick={() => {
              setGraded(true);
              step.onDone();
              scrollTo({ top: 0 });
            }}
          >
            Auswerten
          </button>
        </div>
      )}
    </div>
  );
}
