import { useEffect } from "react";
import type { Sheet as SheetT, Topic } from "../exams/types";
import { Glass } from "../components/Glass";
import { Tr } from "../components/Tr";
import type { StepCtx } from "../App";

// Ein Baustein: Tabelle, Liste, Text oder Merksatz. Breite Tabellen werden auf dem Handy zu Karten.
function Block({ b }: { b: SheetT }) {
  return (
    <>
      {b.h && <h4 className="sh4">{b.h}</h4>}
      {b.text && (
        <p className="stext">
          <Tr s={b.text} />
        </p>
      )}
      {b.note && (
        <p className="snote">
          <Tr s={b.note} />
        </p>
      )}
      {b.list && (
        <ul className="slist">
          {b.list.map((x) => (
            <li key={x}>
              <Tr s={x} />
            </li>
          ))}
        </ul>
      )}
      {b.rows && (
        <div className={`stabw ${b.head && b.head.length > 3 ? "wide" : ""}`}>
          <table className="stab">
            {b.head && (
              <thead>
                <tr>
                  {b.head.map((h, i) => (
                    <th key={i} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        <Tr s={c} />
                      </th>
                    ) : (
                      <td key={j} data-label={b.head?.[j] || ""}>
                        <Tr s={c} />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function TopicCard({ t }: { t: Topic }) {
  return (
    <Glass className="sheet" as="section">
      <h3 className="sh3" id={"t-" + t.id}>
        {t.title}
      </h3>
      {t.sheet.map((b, i) => (
        <Block key={i} b={b} />
      ))}
    </Glass>
  );
}

/** Lernzettel-Tab: alle Themen zum Durchlesen. */
export function Sheets({ topics, overview }: { topics: Topic[]; overview?: string[] }) {
  return (
    <div className="sheets">
      {overview && (
        <Glass className="sheet" as="section">
          <h3 className="sh3">Was drankommt</h3>
          <ol className="slist ol">
            {overview.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </Glass>
      )}
      <nav className="toc" aria-label="Themen">
        {topics.map((t) => (
          <a key={t.id} href={"#t-" + t.id} onClick={(e) => (e.preventDefault(), document.getElementById("t-" + t.id)?.scrollIntoView({ behavior: "smooth" }))}>
            {t.title}
          </a>
        ))}
      </nav>
      {topics.map((t) => (
        <TopicCard key={t.id} t={t} />
      ))}
    </div>
  );
}

/** Lernpfad-Schritt "ansehen": ein Thema, dann weiter. */
export function SheetStep({ topic, step }: { topic: Topic; step: StepCtx }) {
  useEffect(() => {
    step.onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="sheets">
      <TopicCard t={topic} />
      {step.active && (
        <div className="btns center">
          <button type="button" className="pill" onClick={step.onNext}>
            Nächster Schritt
          </button>
        </div>
      )}
    </div>
  );
}
