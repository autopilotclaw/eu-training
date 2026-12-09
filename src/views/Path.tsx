import { flatSteps, type FlatStep } from "../data";
import type { Exam } from "../exams/types";
import { daysTo, fmtDate } from "../exams";
import { nb } from "../lib/util";
import { Glass } from "../components/Glass";
import { Check, ChevronRight, External } from "../components/Icons";
import type { Score } from "../App";

function examTitle(date: string) {
  const d = daysTo(date);
  if (d < 0) return "Prüfung vorbei";
  if (d === 0) return "Prüfung heute";
  if (d === 1) return "Prüfung morgen";
  if (d < 7) return `Prüfung in ${d} Tagen`;
  return "Prüfung am " + fmtDate(date);
}

export function Path({
  exam,
  done,
  scores,
  onRun,
  onLink,
}: {
  exam: Exam;
  done: Record<string, 1>;
  scores: Record<string, Score>;
  onRun: (s: FlatStep) => void;
  onLink: (id: string) => void;
}) {
  const PATH = exam.path;
  const STEPS = flatSteps(PATH);
  const total = STEPS.length;
  // Tagesplan: was fehlt, verteilt auf die Tage bis zur Prüfung (Prüfungstag selbst zählt nicht)
  const left = daysTo(exam.date);
  const plan = left >= 1 ? Math.ceil(STEPS.filter((s) => !done[s.id]).length / left) : 0;
  const dn = STEPS.filter((x) => done[x.id]).length;
  const nx = STEPS.find((x) => !done[x.id]);

  return (
    <div className="path">
      <div className="ptop">
        <h2 className="h2">{examTitle(exam.date)}</h2>
        <p className="muted">
          <span className="num">
            {dn} von {total}
          </span>{" "}
          Schritten geschafft.{" "}
          {plan > 0 && (
            <>
              Heute: <b className="num">etwa {plan} Schritte</b>.{" "}
            </>
          )}
          Die komplette Aufgabe am Ende jedes Blocks ist wie im Test.
        </p>
        <div className="track big" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={dn} aria-label="Lernfortschritt">
          <i style={{ transform: `scaleX(${dn / total})` }} />
        </div>
        {nx ? (
          <button type="button" className="pill wide" onClick={() => onRun(nx)}>
            <span className="pill-k">Weiterlernen</span>
            <span className="pill-v">
              {nx.blatt.title.split(":")[0]}, {nx.n}
            </span>
          </button>
        ) : (
          <p>
            <b>Alles geschafft.</b> Wiederhole einzelne Schritte, wann du willst.
          </p>
        )}
      </div>

      {exam.weak && (
        <Glass className="weakbox" as="section">
          <details>
            <summary>
              Deine {exam.weak.length} Schwächen <span className="mini">kommen in allen Übungen öfter dran</span>
            </summary>
            <ul>
              {exam.weak.map((w) => (
                <li key={w}>{nb(w)}</li>
              ))}
            </ul>
          </details>
        </Glass>
      )}

      {PATH.map((b) => {
        const c = b.steps.filter((x) => done[x.id]).length;
        return (
          <section className="psec" key={b.id} aria-labelledby={"h-" + b.id}>
            <div className="phead">
              <h3 id={"h-" + b.id}>{b.title}</h3>
              <span className="num">
                {c} von {b.steps.length}
              </span>
            </div>
            <p className="pgoal">{b.goal}</p>
            <Glass className="list steps">
              {b.steps.map((st) => {
                const flat = STEPS.find((x) => x.id === st.id)!;
                const sc = scores[st.id];
                const tried = !done[st.id] && !!sc;
                const inner = (
                  <>
                    <span
                      className={`dot ${done[st.id] ? "on" : tried ? "try" : ""}`}
                      aria-label={done[st.id] ? "erledigt" : tried ? "versucht, noch nicht bestanden" : "offen"}
                    >
                      {done[st.id] && <Check size={13} />}
                    </span>
                    <span className={`st ${st.exam ? "exam" : ""}`}>
                      {st.n}
                      <small>{st.d}</small>
                    </span>
                    {sc && (
                      <span className={`score-tag num ${tried ? "warn" : ""}`}>
                        {sc.ok} von {sc.n}
                      </span>
                    )}
                    {st.exam && !sc ? <span className="tagx">Test</span> : st.link ? <span className="tagx">Extern</span> : null}
                    {st.link ? <External size={16} className="chev" /> : <ChevronRight size={16} className="chev" />}
                  </>
                );
                return st.link ? (
                  <a key={st.id} className="srow" href={st.link} target="_blank" rel="noopener noreferrer" onClick={() => onLink(st.id)}>
                    {inner}
                  </a>
                ) : (
                  <button key={st.id} type="button" className="srow" onClick={() => onRun(flat)}>
                    {inner}
                  </button>
                );
              })}
            </Glass>
          </section>
        );
      })}
    </div>
  );
}
