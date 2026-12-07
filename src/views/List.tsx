import { useEffect } from "react";
import { CODE, EU, KAND, NOT_EU_TEXT, type Item } from "../data";
import { Glass } from "../components/Glass";
import type { StepCtx } from "../App";

function CTable({ rows, caption }: { rows: Item[]; caption: string }) {
  return (
    <Glass className="list ctab-wrap">
      <table className="ctab">
        <caption className="sr">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Land</th>
            <th scope="col">Kürzel</th>
            <th scope="col">Hauptstadt</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((x) => (
            <tr key={x.a}>
              <td>{x.a}</td>
              <td className="k">{CODE[x.a] || ""}</td>
              <td>
                {x.b}
                {x.t && <div className="m">{x.t}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Glass>
  );
}

export function List({ step }: { step: StepCtx }) {
  useEffect(() => {
    step.onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="llist">
      <p className="muted lead">Erst lesen, dann in den nächsten Schritten abfragen. Grau steht die Eselsbrücke.</p>
      <h3 className="h3">27 EU-Mitglieder</h3>
      <CTable rows={EU} caption="27 EU-Mitglieder" />
      <h3 className="h3">9 Beitrittskandidaten</h3>
      <CTable rows={KAND} caption="9 Beitrittskandidaten" />
      <Glass className="task">
        <b>Nicht in der EU, keine Kandidaten</b>
        <p>{NOT_EU_TEXT}</p>
      </Glass>
      {step.active && (
        <div className="btns">
          <button type="button" className="pill" onClick={step.onNext}>
            Gelesen, nächster Schritt
          </button>
        </div>
      )}
    </div>
  );
}
