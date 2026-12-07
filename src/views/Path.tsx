import { PATH, STEPS, type FlatStep } from "../data";
import { Glass } from "../components/Glass";
import { Check, ChevronRight, External, Reset } from "../components/Icons";
import type { Score } from "../App";

// Prüfung am Dienstag, 08.12.2026
const EXAM = new Date(2026, 11, 8);
function examTitle() {
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const d = Math.round((EXAM.getTime() - today.getTime()) / 864e5);
  if (d === 0) return "Prüfung heute";
  if (d === 1) return "Prüfung morgen";
  if (d > 1 && d < 7) return `Prüfung in ${d} Tagen`;
  return "Prüfung am Dienstag";
}

export function Path({
  done,
  scores,
  onRun,
  onLink,
  onReset,
}: {
  done: Record<string, 1>;
  scores: Record<string, Score>;
  onRun: (s: FlatStep) => void;
  onLink: (id: string) => void;
  onReset: () => void;
}) {
  const total = STEPS.length;
  const dn = STEPS.filter((x) => done[x.id]).length;
  const nx = STEPS.find((x) => !done[x.id]);

  return (
    <div className="path">
      <div className="ptop">
        <h2 className="h2">{examTitle()}</h2>
        <p className="muted">
          <span className="num">
            {dn} von {total}
          </span>{" "}
          Schritten geschafft. Arbeite jedes Blatt von oben nach unten durch. Die komplette Aufgabe am Ende ist wie im Test.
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
        <button
          type="button"
          className="link treset resetall"
          onClick={() => {
            if (confirm("Alles zurücksetzen? Haken, Punkte, Fehlerliste, Tabellen und Texte werden gelöscht. Deine Gesichter-Fotos bleiben.")) onReset();
          }}
        >
          <Reset size={15} />
          Alles zurücksetzen
        </button>
      </div>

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
