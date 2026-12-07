import { useState } from "react";
import { MODEL, TASK_WRITE, WCHK } from "../data";
import { Glass } from "../components/Glass";
import { Check, Cross } from "../components/Icons";
import { useStored } from "../lib/util";
import type { StepCtx } from "../App";

const rich = (p: string) => {
  const m = p.match(/^\*\*(.+?)\*\*(.*)$/s);
  return m ? (
    <>
      <b>{m[1]}</b>
      {m[2]}
    </>
  ) : (
    p
  );
};

export function Write({ step }: { step: StepCtx }) {
  const [text, setText] = useStored("eu-write", "");
  const [show, setShow] = useState(false);
  const hits = WCHK.map(([l, re]) => [l, re.test(text)] as const);
  const n = hits.filter((h) => h[1]).length;

  return (
    <div className="write">
      <Glass className="task">
        <b>Aufgabe</b>
        <p>{TASK_WRITE}</p>
      </Glass>
      <Glass className="tarea">
        <textarea
          aria-label="Deine Antwort"
          placeholder="Schreib hier deine Antwort, so wie im Test …"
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
            const got = WCHK.filter(([, re]) => re.test(text)).length;
            step.onScore(got, WCHK.length, got === WCHK.length);
          }}
        >
          {show ? "Nochmal prüfen" : "Mit Lösung vergleichen"}
        </button>
        {show && step.active && (
          <button type="button" className="pill sec" onClick={step.onNext}>
            Nächster Schritt
          </button>
        )}
      </div>
      {show && (
        <div className="wres">
          <div className="score num">
            {n} von {WCHK.length}
          </div>
          <p className="mini">Punkte, die in deinem Text vorkommen. Dieser Check sucht nur nach Stichworten, lies die Musterlösung trotzdem.</p>
          <Glass className="list checks">
            {hits.map(([l, h]) => (
              <div key={l} className="crow">
                <span className={h ? "y" : "n"}>{h ? <Check size={16} title="drin" /> : <Cross size={16} title="fehlt" />}</span>
                <span>{l}</span>
              </div>
            ))}
          </Glass>
          <Glass className="model">
            <h4>Musterlösung</h4>
            {MODEL.map((p, i) => (
              <p key={i}>{rich(p)}</p>
            ))}
          </Glass>
        </div>
      )}
    </div>
  );
}
