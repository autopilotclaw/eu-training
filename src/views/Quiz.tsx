import { sk } from "../exams";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { ALT, GROUPS, PERS, TRAPS, capOf, landOf, type Item, type QuizDef } from "../data";
import { lev, norm, shuf, uniq, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Check, Cross, Swap } from "../components/Icons";
import type { StepCtx } from "../App";

type Round = {
  deck: Item[];
  cur: Item | null;
  options: string[];
  total: number;
  done: number;
  mistakes: number;
  answered: boolean;
  ok: boolean;
  typo: boolean;
  chosen: string | null;
  typed: string;
  finished: boolean;
  wrong: Set<string>;
  missed: Set<Item>;
};

// Fragen, die mindestens einmal falsch waren (auch ohne Länder-Auswahl gezählt)
const firstWrong = (st: Round) => st.missed.size;

type Props = {
  def: QuizDef;
  flip: boolean;
  typing: boolean;
  onFlip?: () => void;
  onTyping?: (t: boolean) => void;
  step: StepCtx;
};

export function Quiz({ def, flip, typing, onFlip, onTyping, step }: Props) {
  const [sel, setSel] = useStored<Record<string, string[]>>(sk("sel"), {});
  const [wrongMap, setWrongMap] = useStored<Record<string, string[]>>(sk("wrong"), {});
  const [selecting, setSelecting] = useState<Set<string> | null>(null);
  const r = useRef<Round | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [, force] = useReducer((x: number) => x + 1, 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const typeMode = typing && !def.noType;
  const selectable = !!(def.cap || def.pick);

  const selOf = useCallback(() => {
    const s = sel[def.id];
    if (selectable && s && s.length) return s.filter((a) => def.set.some((x) => x.a === a));
    return def.set.map((x) => x.a);
  }, [sel, def, selectable]);

  // Harte Ablenker aus derselben Region (1:1 wie Vorlage)
  const similar = useCallback(
    (ans: string): string[] => {
      const land = flip ? ans : landOf[ans] || ans;
      const g = GROUPS.filter((g) => g.includes(land)).flat();
      if (!def.cap) return [];
      if (flip) return shuf(uniq(g).filter((x) => x !== ans && capOf[x]));
      const traps = TRAPS[land] || [];
      return [...shuf(traps).slice(0, 1), ...shuf(uniq(g).filter((x) => x !== land).map((x) => capOf[x]).filter(Boolean))];
    },
    [def, flip],
  );

  const answerOf = (it: Item) => (flip ? it.a : it.b);

  const options = useCallback(
    (it: Item) => {
      if (typeMode) return [];
      const ans = answerOf(it);
      const pool = uniq((def.faceQuiz ? PERS.map((p) => p.a) : def.set.map((x) => (flip ? x.a : x.b)))).filter((x) => x !== ans);
      const hard = uniq(similar(ans)).filter((x) => x !== ans);
      const picks = uniq([...hard, ...shuf(pool)]).slice(0, 3);
      return shuf([ans, ...picks]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [def, flip, typeMode, similar],
  );

  const finish = useCallback(() => {
    const st = r.current!;
    st.finished = true;
    if (selectable) setWrongMap((m) => ({ ...m, [def.id]: [...st.wrong] }));
    step.onDone();
    force();
  }, [selectable, setWrongMap, def.id, step]);

  const next = useCallback(() => {
    clearTimeout(timer.current);
    const st = r.current;
    if (!st || st.finished) return;
    if (!st.deck.length) return finish();
    st.cur = st.deck.shift()!;
    st.options = options(st.cur);
    st.answered = false;
    st.ok = false;
    st.typo = false;
    st.chosen = null;
    st.typed = "";
    force();
  }, [finish, options]);

  const start = useCallback(() => {
    clearTimeout(timer.current);
    const s = new Set(selOf());
    let deck = shuf(def.set.filter((x) => s.has(x.a)));
    if (!deck.length) deck = shuf(def.set);
    r.current = {
      deck, cur: null, options: [], total: deck.length, done: 0, mistakes: 0, answered: false, ok: false,
      typo: false, chosen: null, typed: "", finished: false, wrong: new Set(), missed: new Set(),
    };
    next();
  }, [selOf, def.set, next]);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
    // nur beim Mount: Key-Wechsel startet neu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const result = (ok: boolean, typo = false) => {
    const st = r.current!;
    const cur = st.cur!;
    if (!ok && selectable) st.wrong.add(cur.a);
    if (!ok) st.missed.add(cur);
    st.answered = true;
    st.ok = ok;
    st.typo = typo;
    if (!ok) {
      st.mistakes++;
      st.deck.splice(Math.min(3, st.deck.length), 0, cur);
    } else st.done++;
    force();
    const ms = ok ? (cur.t || typo ? 1400 : 550) : 2600;
    timer.current = window.setTimeout(next, ms);
  };

  const pick = (o: string) => {
    const st = r.current;
    if (!st || st.answered || !st.cur) return;
    st.chosen = o;
    result(o === answerOf(st.cur));
  };

  const check = () => {
    const st = r.current;
    if (!st || st.answered || !st.cur) return;
    const v = norm(st.typed);
    if (!v) return;
    const ans = answerOf(st.cur);
    const targets = [ans, ...(ALT[ans] || [])].map(norm);
    let ok = targets.includes(v),
      typo = false;
    if (!ok && targets.some((t) => t.length > 4 && lev(v, t) <= 1)) ok = typo = true;
    result(ok, typo);
  };

  // Tastatur: 1–4 antworten, Enter weiter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = r.current;
      if (!st || selecting || st.finished) return;
      const inInput = (e.target as HTMLElement)?.tagName === "INPUT";
      if (inInput && !st.answered) return;
      if (/^[1-4]$/.test(e.key) && !st.answered && !typeMode) {
        const o = st.options[+e.key - 1];
        if (o) pick(o);
      } else if (e.key === "Enter" && st.answered) {
        e.preventDefault();
        next();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (typeMode && r.current && !r.current.answered) inputRef.current?.focus({ preventScroll: true });
  });

  const st = r.current;
  const showRow = !def.faceQuiz && !(def.noType && !def.flip && !def.pick);

  const controls = showRow && (
    <div className="qrow">
      {!def.noType ? (
        <Seg
          label="Antwortart"
          size="sm"
          options={[
            { v: "pick", label: "Auswählen" },
            { v: "type", label: "Schreiben" },
          ]}
          value={typing ? "type" : "pick"}
          onChange={(v) => onTyping?.(v === "type")}
        />
      ) : (
        <span />
      )}
      <span className="qlinks">
        {selectable && (
          <button
            type="button"
            className="link"
            onClick={() => {
              clearTimeout(timer.current);
              setSelecting(new Set(selOf()));
            }}
          >
            Auswahl ({selOf().length})
          </button>
        )}
        {def.flip && (
          <button type="button" className="link" onClick={onFlip}>
            <Swap size={15} /> Umdrehen
          </button>
        )}
      </span>
    </div>
  );

  if (selecting) {
    const wr = (wrongMap[def.id] || []).filter((a) => def.set.some((x) => x.a === a));
    const toggle = (a: string) => {
      const n = new Set(selecting);
      if (n.has(a)) n.delete(a);
      else n.add(a);
      setSelecting(n);
    };
    return (
      <>
        {controls}
        <div className="selpanel">
          <h2 className="h2">Welche Länder willst du üben?</h2>
          <p className="muted">Tippe an, was rein soll. Blau wird abgefragt.</p>
          <div className="btns">
            <button type="button" className="pill sec" onClick={() => setSelecting(new Set(def.set.map((x) => x.a)))}>
              Alle
            </button>
            <button type="button" className="pill sec" onClick={() => setSelecting(new Set())}>
              Keine
            </button>
            <button type="button" className="pill sec" disabled={!wr.length} onClick={() => setSelecting(new Set(wr))}>
              Meine Fehler ({wr.length})
            </button>
          </div>
          <div className="bank">
            {def.set.map((x) => (
              <button
                type="button"
                key={x.a}
                className={`chip ${selecting.has(x.a) ? "sel" : ""}`}
                aria-pressed={selecting.has(x.a)}
                onClick={() => toggle(x.a)}
              >
                {x.a}
              </button>
            ))}
          </div>
          <div className="btns sel-actions">
          <button
            type="button"
            className="link"
            onClick={() => {
              setSelecting(null);
              // war die Frage schon beantwortet, geht es mit der nächsten weiter
              if (r.current?.answered) next();
            }}
          >
            Abbrechen
          </button>
          <button
            type="button"
            className="pill"
            disabled={!selecting.size}
            onClick={() => {
              setSel((s) => ({ ...s, [def.id]: [...selecting] }));
              setSelecting(null);
              // neue Auswahl erst nach dem State-Update lesen
              setTimeout(() => {
                const s = new Set(selecting);
                let deck = shuf(def.set.filter((x) => s.has(x.a)));
                if (!deck.length) deck = shuf(def.set);
                r.current = {
                  deck, cur: null, options: [], total: deck.length, done: 0, mistakes: 0, answered: false, ok: false,
                  typo: false, chosen: null, typed: "", finished: false, wrong: new Set(), missed: new Set(),
                };
                next();
              }, 0);
            }}
          >
            Los mit {selecting.size} {selecting.size === 1 ? "Land" : "Ländern"}
          </button>
          </div>
        </div>
      </>
    );
  }

  if (!st || !st.cur) return <>{controls}</>;

  if (st.finished) {
    return (
      <>
        {controls}
        <div className="done">
          <div className="big num">
            {st.total} von {st.total}
          </div>
          <p className="muted">
            {st.mistakes ? `${st.mistakes} Fehler auf dem Weg. ` : "Ohne einen Fehler. "}
            {st.wrong.size > 0 || st.mistakes ? (
              <span className="num">
                {st.total - firstWrong(st)} von {st.total} beim ersten Versuch richtig.
              </span>
            ) : null}
          </p>
          <div className="btns center">
            {step.active ? (
              <>
                <button type="button" className="pill" onClick={step.onNext}>
                  Nächster Schritt
                </button>
                <button type="button" className="pill sec" onClick={start}>
                  Nochmal
                </button>
              </>
            ) : (
              <button type="button" className="pill" onClick={start}>
                Nochmal üben
              </button>
            )}
          </div>
        </div>
      </>
    );
  }

  const cur = st.cur;
  const ans = answerOf(cur);
  const q = flip ? cur.b : cur.a;
  const lab = def.lab[flip ? 1 : 0] || def.lab[0];

  return (
    <>
      {controls}
      <div
        className="quiz"
        onClick={(e) => {
          if (st.answered && !(e.target as HTMLElement).closest(".qrow")) next();
        }}
      >
        <div className="prog">
          <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={st.total} aria-valuenow={st.done} aria-label="Fortschritt">
            <i style={{ transform: `scaleX(${st.done / st.total})` }} />
          </div>
          <span className="cnt num">
            {st.done} von {st.total}
          </span>
        </div>
        <p className="lab">{lab}</p>
        {cur.img ? <img className="face" src={cur.img} alt="Foto einer Person" /> : <p className="q">{q}</p>}

        {typeMode ? (
          <form
            className="type"
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <Glass className="typebox">
              <input
                ref={inputRef}
                key={cur.a + cur.b}
                aria-label="Antwort"
                autoComplete="off"
                autoCapitalize="words"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                placeholder="Antwort eingeben"
                readOnly={st.answered}
                className={st.answered ? (st.ok ? "ok" : "no") : ""}
                value={st.typed}
                onChange={(e) => {
                  st.typed = e.target.value;
                  force();
                }}
              />
              <button type="submit" disabled={st.answered}>
                Prüfen
              </button>
            </Glass>
          </form>
        ) : (
          <Glass className="list opts">
            {st.options.map((o, i) => {
              const isAns = o === ans;
              const cls = st.answered ? (isAns ? "ok" : o === st.chosen ? "no" : "") : "";
              return (
                <button
                  type="button"
                  key={o}
                  className={`opt ${cls}`}
                  aria-disabled={st.answered}
                  onClick={(e) => {
                    if (!st.answered) {
                      e.stopPropagation();
                      pick(o);
                    }
                  }}
                >
                  <span>{o}</span>
                  {cls === "ok" ? <Check size={18} /> : cls === "no" ? <Cross size={18} /> : <kbd>{i + 1}</kbd>}
                </button>
              );
            })}
          </Glass>
        )}

        <div className="fb" aria-live="polite">
          {st.answered &&
            (st.ok ? (
              <>
                <b className="ok">Richtig</b>
                {st.typo && (
                  <span>
                    Kleiner Tippfehler. Richtig: <b>{ans}</b>
                  </span>
                )}
                {cur.t && <span>{cur.t}</span>}
              </>
            ) : (
              <>
                <span>
                  <b className="no">Richtig wäre:</b>{" "}
                  {cur.img ? (
                    <b>{cur.b}</b>
                  ) : (
                    <>
                      <b>{cur.a}</b> – <b>{cur.b}</b>
                    </>
                  )}
                </span>
                {cur.t && <span className="mnemo">{cur.t}</span>}
                <span>Die Frage kommt gleich nochmal.</span>
              </>
            ))}
          {st.answered && <span className="tapnext">Tippen oder Enter für weiter</span>}
        </div>
      </div>
    </>
  );
}
