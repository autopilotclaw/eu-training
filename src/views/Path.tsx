import { PATH, STEPS, type FlatStep } from "../data";
import { Glass } from "../components/Glass";
import { Check, ChevronRight, External } from "../components/Icons";

export function Path({
  done,
  onRun,
  onLink,
  onReset,
}: {
  done: Record<string, 1>;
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
        <h2 className="h2">Prüfung am Dienstag</h2>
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
                const inner = (
                  <>
                    <span className={`dot ${done[st.id] ? "on" : ""}`} aria-label={done[st.id] ? "erledigt" : "offen"}>
                      {done[st.id] && <Check size={13} />}
                    </span>
                    <span className={`st ${st.exam ? "exam" : ""}`}>
                      {st.n}
                      <small>{st.d}</small>
                    </span>
                    {st.exam ? <span className="tagx">Test</span> : st.link ? <span className="tagx">Extern</span> : null}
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
      <button
        type="button"
        className="link muted-link"
        onClick={() => {
          if (confirm("Fortschritt wirklich zurücksetzen? Alle Haken verschwinden.")) onReset();
        }}
      >
        Fortschritt zurücksetzen
      </button>
    </div>
  );
}
