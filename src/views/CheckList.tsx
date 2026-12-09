import type { Topic } from "../exams/types";
import { sk } from "../exams";
import { useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Check, ChevronRight } from "../components/Icons";

export type CheckState = Record<string, { p: number; ok?: boolean }>;

/** Check-Tab: pro Thema ein Regler 0–100 %, Haken wird grün bei 100 % oder per Tipp. */
export function CheckList({ topics, onOpen }: { topics: Topic[]; onOpen?: (id: string) => void }) {
  const [st, setSt] = useStored<CheckState>(sk("check"), {});
  const sum = topics.reduce((s, t) => s + (st[t.id]?.ok ? 100 : st[t.id]?.p || 0), 0);
  const avg = Math.round(sum / Math.max(1, topics.length));
  const okN = topics.filter((t) => st[t.id]?.ok).length;

  return (
    <div className="check">
      <div className="ptop">
        <h2 className="h2">Wie sicher bist du?</h2>
        <p className="muted">
          Schieb den Regler, so ehrlich wie möglich. Tipp auf ein Thema, um es im Lernzettel nachzulesen. Bei 100 % wird der Haken grün. <span className="num">{okN} von {topics.length}</span> Themen sitzen, im
          Schnitt <span className="num">{avg} %</span>.
        </p>
      </div>
      <Glass className="list checks">
        {topics.map((t) => {
          const p = st[t.id]?.ok ? 100 : st[t.id]?.p || 0;
          const ok = !!st[t.id]?.ok;
          return (
            <div className="ckrow" key={t.id}>
              <button
                type="button"
                className={`ckbox ${ok ? "on" : ""}`}
                aria-pressed={ok}
                aria-label={`${t.title}: ${ok ? "sitzt" : "sitzt noch nicht"}`}
                onClick={() => setSt((s) => ({ ...s, [t.id]: { p: ok ? Math.min(p, 90) : 100, ok: !ok } }))}
              >
                {ok && <Check size={15} />}
              </button>
              <div className="ckmain">
                {onOpen ? (
                  <button type="button" className="cktitle link" onClick={() => onOpen(t.id)}>
                    {t.title}
                    <ChevronRight size={14} />
                  </button>
                ) : (
                  <span className="cktitle">{t.title}</span>
                )}
                <span className="ckslide">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={10}
                    value={p}
                    aria-label={`${t.title}: wie sicher in Prozent`}
                    style={{ "--p": p + "%" } as React.CSSProperties}
                    onChange={(e) => {
                      const v = +e.target.value;
                      setSt((s) => ({ ...s, [t.id]: { p: v, ok: v === 100 } }));
                    }}
                  />
                  <span className="ckp num">{p} %</span>
                </span>
              </div>
            </div>
          );
        })}
      </Glass>
    </div>
  );
}
