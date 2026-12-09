import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Card, DrillDef } from "../exams/types";
import { curExam, sk } from "../exams";
import { lev, nb, norm, shuf, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Check, Cross, Speaker } from "../components/Icons";
import type { StepCtx } from "../App";

// ---------- Antworten prüfen: Groß/Klein und Akzente egal, 1 Tippfehler (außer exact) ----------
const ART = /^(un|une|le|la|les|l|ein|eine|der|die|das)\s+/;
const DROP = /\b(qn|qc|inf|jdm|jdn|etw)\b|\+/g;
// Varianten einer Lösung: ohne Klammern, ohne qn/qc, Teile bei "," und "/", ohne Artikel
function variants(ans: string): string[] {
  const out = new Set<string>();
  const add = (s: string) => {
    const n = norm(s.replace(DROP, " "));
    if (n) {
      out.add(n);
      out.add(n.replace(ART, ""));
    }
  };
  const bases = [ans, ans.replace(/\([^)]*\)/g, " ")];
  for (const b of bases) {
    add(b);
    for (const part of b.split(/,|\s\/\s/)) {
      add(part);
      // "Erzieher/in" → Erzieher, Erzieherin · "un éducateur/une éducatrice" → beide
      const sl = part.split("/");
      if (sl.length === 2) {
        if (/^[a-zäöü]{1,3}\)?$/.test(sl[1].trim())) {
          add(sl[0]);
          add(sl[0] + sl[1].trim());
        } else sl.forEach(add);
      }
    }
  }
  return [...out];
}

type J = { ok: boolean; typo: boolean };
function judge(input: string, t: { label?: string; ans: string; alt?: string[] }, exact: boolean, loose: boolean, dict: boolean): J {
  // Vokabeln: qn/qc/inf mitgetippt ist auch richtig
  let v = norm(loose ? input.replace(DROP, " ") : input);
  if (!v) return { ok: false, typo: false };
  // Pronomen mitgetippt ("je me plains") ist auch richtig
  const lab = t.label ? norm(t.label.replace(/\(.*?\)/g, "")) : "";
  if (lab && v.startsWith(lab + " ")) v = v.slice(lab.length + 1);
  const targets = loose ? [t.ans, ...(t.alt || [])].flatMap(variants) : [t.ans, ...(t.alt || [])].map(norm);
  const raw = input.trim().toLowerCase();
  if (targets.includes(v)) {
    // akzeptiert, aber anders geschrieben (z. B. Akzent vergessen) → richtige Schreibweise zeigen
    const same = [t.ans, ...(t.alt || [])].some((x) => x.toLowerCase() === raw || x.toLowerCase().endsWith(" " + raw));
    return { ok: true, typo: !same && !loose };
  }
  if (dict) {
    const w = norm(t.ans);
    if (lev(v, w) <= Math.max(2, Math.floor(w.length / 12))) return { ok: true, typo: true };
    return { ok: false, typo: false };
  }
  if (!exact && targets.some((w) => w.length >= 4 && lev(v, w) <= 1)) return { ok: true, typo: true };
  return { ok: false, typo: false };
}

// ---------- Vorlesen ----------
function useFrVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") {
      setVoice(null);
      return;
    }
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      const fr = vs.filter((v) => v.lang.toLowerCase().startsWith("fr"));
      setVoice(fr.find((v) => v.lang.toLowerCase() === "fr-fr") || fr[0] || (vs.length ? null : undefined));
    };
    pick();
    speechSynthesis.addEventListener("voiceschanged", pick);
    // manche Browser melden nie "voiceschanged": nach 1,5 s gilt keine Stimme als keine Stimme
    const t = setTimeout(() => setVoice((v) => (v === undefined ? null : v)), 1500);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", pick);
      clearTimeout(t);
      speechSynthesis.cancel();
    };
  }, []);
  const speak = useCallback(
    (text: string, slow: boolean) => {
      if (!voice) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = slow ? 0.7 : 1;
      speechSynthesis.speak(u);
    },
    [voice],
  );
  return { voice, speak };
}

// ---------- Karten bauen ----------
type Live = Card & { key: string };
const isWeak = (c: Card) => (c.tags || []).some((t) => t !== "special");

function vocabCards(def: DrillDef, rev: boolean): Card[] {
  return (def.vocab || []).map((v) => ({
    id: (rev ? "de:" : "fr:") + v.fr,
    q: rev ? v.de : v.fr,
    sub: rev ? "auf Französisch" : "auf Deutsch",
    choose: { options: [rev ? v.fr : v.de], ans: rev ? v.fr : v.de },
    type: [{ ans: rev ? v.fr : v.de }],
    tags: v.tags,
  }));
}

const ROUND = 12;
const EXAM_N = 15;

// Runde: falsche zuerst, Schwächen und Sonderformen doppelt gewichtet, dann zufällig auffüllen
function pickRound(all: Card[], n: number, wrong: string[]): Card[] {
  if (all.length <= n) return shuf(all);
  const w = all.filter((c) => wrong.includes(c.id));
  const rest = all.filter((c) => !wrong.includes(c.id));
  const weighted = shuf(rest.flatMap((c) => (c.tags?.length ? [c, c] : [c])));
  const out: Card[] = [...shuf(w).slice(0, Math.ceil(n / 2))];
  for (const c of weighted) {
    if (out.length >= n) break;
    if (!out.includes(c)) out.push(c);
  }
  return shuf(out);
}

type Res = { card: Live; ok: boolean; choseOk: boolean | null; typed: string[]; marks: J[] };

export function Drill({
  id,
  def,
  exam,
  rev,
  typing,
  onOpts,
  step,
}: {
  id: string;
  def: DrillDef;
  exam: boolean;
  rev: boolean;
  typing: boolean;
  onOpts: (o: { rev?: boolean; typing?: boolean }) => void;
  step: StepCtx;
}) {
  const G = curExam().gloss || {};
  const isVocab = !!def.vocab;
  const all = useMemo(() => (isVocab ? vocabCards(def, rev) : def.cards || []), [def, rev, isVocab]);
  // Auswahl-Antworten aller Karten als Ablenker
  const poolAll = useMemo(() => [...new Set(all.map((c) => c.choose?.ans).filter(Boolean) as string[])], [all]);
  const [wrongMap, setWrongMap] = useStored<Record<string, string[]>>(sk("dwrong"), {});
  const wKey = id + (isVocab ? (rev ? ":de" : ":fr") : "");
  const wrong = (wrongMap[wKey] || []).filter((x) => all.some((c) => c.id === x));
  const { voice, speak } = useFrVoice();

  const [deck, setDeck] = useState<Live[]>([]);
  const [total, setTotal] = useState(0);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"choose" | "type" | "done">("choose");
  const [chosen, setChosen] = useState<string | null>(null);
  const [typed, setTyped] = useState<string[]>([]);
  const [marks, setMarks] = useState<J[] | null>(null);
  const [results, setResults] = useState<Res[]>([]);
  const [firstMiss, setFirstMiss] = useState<Set<string>>(new Set());
  const [finished, setFinished] = useState(false);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [shown, setShown] = useState(false);
  const [opts, setOpts] = useState<string[]>([]);
  const touched = useRef(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const cur = deck[idx];
  const useType = (c: Card) => !!c.type && (!c.choose || !isVocab || typing) && !(isVocab && !typing);
  const useChoose = (c: Card) => !!c.choose && !(isVocab && typing);

  const optionsFor = useCallback(
    (c: Card) => {
      if (!c.choose) return [];
      const base = c.choose.options;
      const needPool = isVocab || def.pool || c.pool;
      if (!needPool) return base;
      const extra = shuf((c.pool || poolAll).filter((x) => !base.includes(x))).slice(0, Math.max(0, 4 - base.length));
      return shuf([...base, ...extra]);
    },
    [isVocab, def.pool, poolAll],
  );

  const showCard = useCallback(
    (c: Live | undefined) => {
      setChosen(null);
      setMarks(null);
      setShown(false);
      setTyped(c?.type ? c.type.map(() => "") : []);
      if (!c) return;
      setOpts(optionsFor(c));
      setPhase(useChoose(c) ? "choose" : "type");
      if (c.say && touched.current) setTimeout(() => speak(c.say!, false), 250);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [optionsFor, speak, typing, isVocab],
  );

  const start = useCallback(
    (only = false) => {
      const src = only ? all.filter((c) => wrong.includes(c.id)) : all;
      const picked = exam ? pickRound(src, EXAM_N, []) : pickRound(src, ROUND, wrong);
      const d = picked.map((c, i) => ({ ...c, key: c.id + "#" + i }));
      setDeck(d);
      setTotal(d.length);
      setIdx(0);
      setResults([]);
      setFirstMiss(new Set());
      setFinished(false);
      setOnlyWrong(only);
      showCard(d[0]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [all, exam, wrongMap, showCard],
  );

  useEffect(() => {
    start(false);
    // nur beim Mount und wenn Richtung/Art wechselt (Key in der Eltern-Komponente)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveWrong = (cardId: string, bad: boolean) =>
    setWrongMap((m) => {
      const l = new Set(m[wKey] || []);
      if (bad) l.add(cardId);
      else l.delete(cardId);
      return { ...m, [wKey]: [...l] };
    });

  // Antwort fertig: Ergebnis speichern. Üben: falsche Karte kommt später nochmal.
  const settle = (ok: boolean, choseOk: boolean | null, t: string[], m: J[]) => {
    const c = cur!;
    setResults((r) => [...r, { card: c, ok, choseOk, typed: t, marks: m }]);
    if (!ok) setFirstMiss((s) => new Set(s).add(c.id));
    if (!firstMiss.has(c.id)) saveWrong(c.id, !ok);
    if (!ok && !exam) {
      setDeck((d) => {
        const n = [...d];
        n.splice(Math.min(idx + 4, n.length), 0, { ...c, key: c.id + "#r" + n.length });
        return n;
      });
    }
    setPhase("done");
    if (exam) next(true);
  };

  const next = (auto = false) => {
    const n = idx + 1;
    if (!auto && phase !== "done") return;
    // im Prüfungsmodus direkt weiter, deck ist dann noch nicht verlängert
    if (n >= (exam ? total : deck.length + 0)) {
      if (exam || n >= deck.length) return end();
    }
    setIdx(n);
    showCard(deck[n]);
  };

  const end = () => {
    setFinished(true);
    setPhase("done");
  };

  // Ergebnis an den Lernpfad melden
  const reported = useRef(false);
  useEffect(() => {
    if (!finished || reported.current) return;
    reported.current = true;
    if (exam) {
      const ok = results.filter((r) => r.ok).length;
      step.onScore(ok, results.length, ok / Math.max(1, results.length) >= (def.pass ?? 0.8));
    } else step.onDone();
  }, [finished, exam, results, step, def.pass]);

  const choose = (o: string) => {
    if (!cur || phase !== "choose") return;
    touched.current = true;
    setChosen(o);
    const right = o === cur.choose!.ans;
    if (useType(cur) && (right || exam)) {
      // Erst entscheiden, dann tippen (auch bei falscher Wahl im Prüfungsmodus)
      setPhase("type");
      setTimeout(() => inputs.current[0]?.focus({ preventScroll: true }), 30);
      return;
    }
    settle(right, right, [], []);
  };

  const submit = () => {
    if (!cur || phase !== "type") return;
    touched.current = true;
    if (typed.every((x) => !x.trim())) return;
    const m = cur.type!.map((t, i) => judge(typed[i] || "", t, !!cur.exact, isVocab, !!cur.dict));
    const choseOk = cur.choose && useChoose(cur) ? chosen === cur.choose.ans : null;
    const ok = m.every((x) => x.ok) && choseOk !== false;
    setMarks(m);
    settle(ok, choseOk, typed, m);
  };

  // Tastatur: 1–4 wählen, Enter weiter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !cur) return;
      const inInput = (e.target as HTMLElement)?.tagName === "INPUT";
      if (phase === "choose" && /^[1-4]$/.test(e.key) && !inInput) {
        const o = opts[+e.key - 1];
        if (o) choose(o);
      } else if (phase === "done" && e.key === "Enter") {
        e.preventDefault();
        next();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (phase === "type" && !exam) inputs.current[0]?.focus({ preventScroll: true });
  }, [phase, idx, exam]);

  // ---------- Kopfzeile ----------
  const controls = (
    <div className="qrow drow">
      {isVocab ? (
        <span className="dsegs">
          <Seg
            label="Richtung"
            size="sm"
            options={[
              { v: "fr", label: "fr → de" },
              { v: "de", label: "de → fr" },
            ]}
            value={rev ? "de" : "fr"}
            onChange={(v) => onOpts({ rev: v === "de" })}
          />
          <Seg
            label="Antwortart"
            size="sm"
            options={[
              { v: "pick", label: "Auswählen" },
              { v: "type", label: "Schreiben" },
            ]}
            value={typing ? "type" : "pick"}
            onChange={(v) => onOpts({ typing: v === "type" })}
          />
        </span>
      ) : (
        <span />
      )}
      {!exam && (
        <span className="qlinks">
          {onlyWrong ? (
            <button type="button" className="link" onClick={() => start(false)}>
              Alle Karten
            </button>
          ) : (
            <button type="button" className="link" disabled={!wrong.length} onClick={() => start(true)}>
              Meine Fehler ({wrong.length})
            </button>
          )}
        </span>
      )}
    </div>
  );

  const intro = (
    <div className="dhead">
      <h2 className="h2">{def.title}</h2>
      <p className="muted">{exam ? "Komplette Aufgabe: keine Hilfe, Auswertung am Ende. Bestanden ab 80 %." : def.intro}</p>
    </div>
  );

  if (finished) {
    const ok = results.filter((r) => r.ok).length;
    const firstOk = total - firstMiss.size;
    const bad = results.filter((r) => !r.ok);
    return (
      <div className="drill">
        {intro}
        {isVocab && !exam && controls}
        <div className="done">
          <div className="big num">{exam ? `${ok} von ${results.length}` : `${firstOk} von ${total}`}</div>
          <p className="muted">
            {exam
              ? ok / Math.max(1, results.length) >= (def.pass ?? 0.8)
                ? "Bestanden. Die Aufgabe sitzt."
                : "Noch nicht bestanden. Unten steht, was richtig gewesen wäre."
              : firstMiss.size
                ? "beim ersten Versuch richtig. Die falschen sind jetzt in Meine Fehler."
                : "beim ersten Versuch richtig. Ohne einen Fehler."}
          </p>
          <div className="btns center">
            {exam && bad.length > 0 && (
              <button type="button" className="pill" onClick={() => start(true)}>
                Falsche nochmal
              </button>
            )}
            {step.active && (
              <button type="button" className={exam && bad.length ? "pill sec" : "pill"} onClick={step.onNext}>
                Nächster Schritt
              </button>
            )}
            {!exam && wrong.length > 0 && (
              <button type="button" className={step.active ? "pill sec" : "pill"} onClick={() => start(true)}>
                Meine Fehler ({wrong.length})
              </button>
            )}
            <button type="button" className="pill sec" onClick={() => start(false)}>
              Nochmal
            </button>
          </div>
        </div>
        {exam && bad.length > 0 && (
          <Glass className="list dres">
            {bad.map((r) => (
              <div className="drow2" key={r.card.key}>
                <span className="q2">{r.card.say ? r.card.q + " " + r.card.say : fill(r.card)}</span>
                <span className="fix">
                  {r.card.choose && r.choseOk === false && <>Richtig: {r.card.choose.ans}. </>}
                  {r.card.type && r.marks.length > 0 && r.marks.some((m) => !m.ok) && (
                    <>Richtig: {r.card.type.map((t) => t.ans).join(" · ")}</>
                  )}
                  {r.card.type && !r.marks.length && <>Richtig: {r.card.type.map((t) => t.ans).join(" · ")}</>}
                </span>
              </div>
            ))}
          </Glass>
        )}
      </div>
    );
  }

  if (!cur) return <div className="drill">{intro}</div>;

  const done = phase === "done";
  const last = results[results.length - 1];
  const showRes = done && !exam && last;
  const doneN = results.filter((r) => r.ok).length;
  const weak = isWeak(cur);
  const chooseVisible = useChoose(cur);

  return (
    <div className="drill">
      {intro}
      {controls}
      <div
        className="quiz"
        onClick={(e) => {
          if (done && !(e.target as HTMLElement).closest("button, input, .qrow")) next();
        }}
      >
        <div className="prog">
          <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={exam ? idx : doneN} aria-label="Fortschritt">
            <i style={{ transform: `scaleX(${(exam ? idx : Math.min(doneN, total)) / Math.max(1, total)})` }} />
          </div>
          <span className="cnt num">
            {exam ? idx + 1 : Math.min(doneN, total)} von {total}
          </span>
        </div>

        <div className="dcard" data-card={cur.id}>
          <p className="lab">
            {cur.sub && <span>{cur.sub}</span>}
            {weak && !exam && <span className="weak">Deine Schwäche</span>}
          </p>
          {cur.say ? (
            <>
              <div className="listen">
                {voice ? (
                  <>
                    <button
                      type="button"
                      className="pill"
                      onClick={() => {
                        touched.current = true;
                        speak(cur.say!, false);
                      }}
                    >
                      <Speaker size={18} /> Anhören
                    </button>
                    <button
                      type="button"
                      className="pill sec"
                      onClick={() => {
                        touched.current = true;
                        speak(cur.say!, true);
                      }}
                    >
                      Langsam
                    </button>
                  </>
                ) : voice === null ? (
                  <p className="vnote" role="note">
                    Keine französische Stimme gefunden. Auf dem iPhone: Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Französisch laden. Bis
                    dahin kannst du dir den Satz anzeigen lassen.
                  </p>
                ) : null}
                {!shown && !done && (
                  <button type="button" className="link" onClick={() => setShown(true)}>
                    Satz zeigen
                  </button>
                )}
              </div>
              {(shown || (done && !exam)) && <p className="said" lang="fr">{nb(cur.say)}</p>}
              <p className="q dq">{cur.q}</p>
            </>
          ) : (
            <p className="q dq" lang={isVocab && rev ? undefined : "fr"}>
              {nb(cur.q)}
            </p>
          )}
          {cur.de && (!cur.deAfter || (done && !exam)) && <p className="dde">{cur.de}</p>}
        </div>

        {chooseVisible && (
          <>
            {cur.type && <p className="mini dstage">{cur.choose!.label || "Wähle"}</p>}
            <Glass className={`list opts ${opts.length <= 3 && opts.every((o) => o.length < 14) ? "row" : ""}`}>
              {opts.map((o, i) => {
                const isAns = o === cur.choose!.ans;
                const picked = o === chosen;
                const reveal = (done && !exam) || (phase === "type" && picked && !exam);
                const cls = reveal ? (isAns ? "ok" : picked ? "no" : "") : picked ? "sel" : "";
                return (
                  <button
                    type="button"
                    key={o}
                    className={`opt ${cls}`}
                    aria-pressed={picked}
                    aria-disabled={phase !== "choose"}
                    onClick={(e) => {
                      if (phase === "choose") {
                        e.stopPropagation();
                        choose(o);
                      }
                    }}
                  >
                    <span>
                      {o}
                      {reveal && G[o] && <small className="de">{G[o]}</small>}
                    </span>
                    {cls === "ok" ? <Check size={18} /> : cls === "no" ? <Cross size={18} /> : <kbd>{i + 1}</kbd>}
                  </button>
                );
              })}
            </Glass>
          </>
        )}

        {cur.type && (phase === "type" || (done && useType(cur) && (!chooseVisible || last?.choseOk !== false))) && (
          <form
            className="dtype"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {cur.type.map((t, i) => {
              const m = marks?.[i];
              const showM = m && !exam;
              return (
                <label key={cur.key + i} className={`dfield ${cur.type!.length > 1 ? "multi" : ""}`}>
                  {t.label && <span className="dlab">{t.label}</span>}
                  <input
                    ref={(el) => {
                      inputs.current[i] = el;
                    }}
                    className={`kin ${showM ? (m.ok ? "is-ok" : "is-no") : ""}`}
                    aria-label={t.label || "Antwort"}
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    lang="fr"
                    enterKeyHint={i === cur.type!.length - 1 ? "go" : "next"}
                    readOnly={done}
                    value={typed[i] || ""}
                    onChange={(e) => setTyped((a) => a.map((x, k) => (k === i ? e.target.value : x)))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && i < cur.type!.length - 1) {
                        e.preventDefault();
                        inputs.current[i + 1]?.focus();
                      }
                    }}
                  />
                  {showM && !m.ok && cur.type!.length > 1 && <span className="kf no">Richtig: {t.ans}</span>}
                  {showM && m.ok && m.typo && <span className="kf typo">Richtig geschrieben: {t.ans}</span>}
                </label>
              );
            })}
            {!done && (
              <button type="submit" className="pill">
                Prüfen
              </button>
            )}
          </form>
        )}

        <div className="fb" aria-live="polite">
          {showRes &&
            (last.ok ? (
              <b className="ok">Richtig</b>
            ) : (
              <span>
                <b className="no">Falsch.</b>{" "}
                {last.choseOk === false ? (
                  <>
                    Richtig wäre: <b className="ans">{cur.choose!.ans}</b>
                    {cur.type && !isVocab && (
                      <>
                        {" "}
                        · Form: <b className="ans">{cur.type.map((t) => t.ans).join(" · ")}</b>
                      </>
                    )}
                  </>
                ) : (
                  cur.type &&
                  cur.type.length === 1 && (
                    <>
                      Richtig: <b className="ans">{cur.type[0].ans}</b>
                    </>
                  )
                )}
              </span>
            ))}
          {showRes && cur.why && <span className="mnemo">{cur.why}</span>}
          {showRes && !last.ok && <span>Die Karte kommt gleich nochmal.</span>}
          {done && !exam && (
            <button type="button" className="pill dnext" onClick={() => next()}>
              Weiter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Lückensatz mit Lösung für die Auswertung
const fill = (c: Card) => (c.type && c.q.includes("___") ? c.q.replace("___", "[" + c.type.map((t) => t.ans).join(" / ") + "]") : c.q);
