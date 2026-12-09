import { sk } from "../exams";
import { useState } from "react";
import { MODEL, TASK_WRITE, WCHK } from "../data";
import type { WriteDef } from "../exams/types";
import { Glass } from "../components/Glass";
import { Check, Cross } from "../components/Icons";
import { useStored, wNorm } from "../lib/util";
import { Tr } from "../components/Tr";
import type { StepCtx } from "../App";

const rich = (p: string) => {
  const m = p.match(/^\*\*(.+?)\*\*(.*)$/s);
  return m ? (
    <>
      <b>{m[1]}</b>
      <Tr s={m[2]} />
    </>
  ) : (
    <Tr s={p} />
  );
};

type Hit = { label: string; ok: boolean; info?: string; bad?: boolean };

// Keyword-Check. EU: ein Treffer pro Punkt. Andere Fächer: Mindestanzahl, Fehler-Fallen und Vokabeln aus der Liste.
function checkText(text: string, def?: WriteDef): Hit[] {
  if (!def) return WCHK.map(([label, re]) => ({ label, ok: re.test(text) }));
  const t = wNorm(text.replace(/[’`´]/g, "'"));
  const out: Hit[] = def.checks.map((c) => {
    const n = (t.match(new RegExp(c.re, c.flags?.includes("g") ? c.flags : (c.flags || "") + "g")) || []).length;
    if (c.bad) return { label: c.label, ok: n === 0, bad: true, info: n ? c.tip : undefined };
    return { label: c.label, ok: n >= (c.min || 1), info: `${n} gefunden` };
  });
  if (def.vocabCheck) {
    const found = def.vocabCheck.words.filter((w) => new RegExp("(^|[^a-z])" + wNorm(w)).test(t));
    out.push({ label: def.vocabCheck.label, ok: found.length >= def.vocabCheck.min, info: found.length ? `${found.length}: ${found.join(", ")}` : "0 gefunden" });
  }
  return out;
}

export function Write({ step, def }: { step: StepCtx; def?: WriteDef }) {
  const [text, setText] = useStored(sk("write"), "");
  const [show, setShow] = useState(false);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const short = words < 20;
  const hits = checkText(text, def);
  const n = hits.filter((h) => h.ok).length;
  const task = def ? def.task : TASK_WRITE;
  const model = def ? def.model : MODEL;

  return (
    <div className={`write ${show ? "shown" : ""}`}>
      <div className="wleft">
        {def && (
          <div className="dhead">
            <h2 className="h2">Interview schreiben</h2>
            {def.hint && <p className="muted">{def.hint}</p>}
          </div>
        )}
        <Glass className="task">
          <b>Aufgabe</b>
          <p>{task}</p>
        </Glass>
        <Glass className="tarea">
          <textarea
            aria-label="Deine Antwort"
            lang={def?.lang}
            placeholder="Schreib hier deine Antwort, so wie im Test …"
            spellCheck={false}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Glass>
        <div className="btns">
          <button
            type="button"
            className="pill"
            onClick={() => {
              setShow(true);
              if (!(short && def)) step.onScore(n, hits.length, n === hits.length);
            }}
          >
            {short && def ? "Musterlösung ansehen" : show ? "Nochmal prüfen" : "Mit Lösung vergleichen"}
          </button>
          {show && step.active && (
            <button type="button" className="pill sec" onClick={step.onNext}>
              Nächster Schritt
            </button>
          )}
        </div>
      </div>
      {show && (
        <div className="wres">
          {short && def ? (
            <p className="mini">Dein Text ist noch kürzer als 20 Wörter, darum gibt es noch keinen Check.</p>
          ) : (
          <>
          <div className="score num">
            {n} von {hits.length}
          </div>
          <p className="mini">Dieser Check sucht nur nach Stichworten. Lies die Musterlösung trotzdem.</p>
          <Glass className="list checks">
            {hits.map((h) => (
              <div key={h.label} className="crow">
                <span className={h.ok ? "y" : "n"}>{h.ok ? <Check size={16} title="erfüllt" /> : <Cross size={16} title="fehlt" />}</span>
                <span>
                  {h.label}
                  {h.info && <small className={h.bad && !h.ok ? "bad" : ""}>{h.info}</small>}
                </span>
              </div>
            ))}
          </Glass>
          </>
          )}
          <Glass className="model">
            <h4>{def?.modelTitle || "Musterlösung"}</h4>
            {model.map((p, i) => (
              <p key={i}>
                {rich(p)}
              </p>
            ))}
          </Glass>
        </div>
      )}
    </div>
  );
}
