import { useEffect, useRef, useState } from "react";
import { TABLES, type TView } from "../data";
import { hit, shuf, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Seg } from "../components/Seg";
import { Check, Cross, Reset } from "../components/Icons";
import type { StepCtx } from "../App";

type Chip = { t: string; r: number; c: number };
// Lern-Auswahl: ganze Tabelle, eine Spalte oder eine Zeile
type Focus = { k: "all" } | { k: "c" | "r"; i: number };
const parseFocus = (f?: string): Focus => {
  const m = /^([cr])(\d+)$/.exec(f || "");
  return m ? { k: m[1] as "c" | "r", i: +m[2] } : { k: "all" };
};
const fKey = (f: Focus) => (f.k === "all" ? "" : f.k + f.i);

const VIEWS: { v: TView; label: string }[] = [
  { v: "look", label: "Ansehen" },
  { v: "learn", label: "Üben" },
  { v: "exam", label: "Prüfung" },
  { v: "write", label: "Schreiben" },
];

export function Tables({
  tid,
  view,
  focus,
  onRoute,
  step,
}: {
  tid: string;
  view: TView;
  focus?: string;
  onRoute: (tid: string, view: TView, focus?: string) => void;
  step: StepCtx;
}) {
  const tb = TABLES.find((t) => t.id === tid) || TABLES[0];
  const f0 = parseFocus(focus);
  const f: Focus = f0.k !== "all" && f0.i >= (f0.k === "c" ? tb.cols : tb.rows).length ? { k: "all" } : f0;
  const inF = (r: number, c: number) => f.k === "all" || (f.k === "c" ? c === f.i : r === f.i);
  const items = tb.items.filter((x) => inF(x[1], x[2]));
  const n = items.length;
  const fresh = () => shuf(items.map((x) => ({ t: x[0], r: x[1], c: x[2] })));
  const fName = f.k === "all" ? "" : f.k === "c" ? tb.cols[f.i] : tb.rows[f.i];
  const fWord = f.k === "c" ? "Spalte" : f.k === "r" ? "Zeile" : "Tabelle";
  // Lernpfad-Schritt "Spalte für Spalte" / "Zeile für Zeile": geht durch alle Spalten bzw. Zeilen
  const walk = step.active && f.k !== "all";
  const total = f.k === "c" ? tb.cols.length : f.k === "r" ? tb.rows.length : 0;
  const isLast = f.k !== "all" && f.i === total - 1;
  const nextF: Focus | null = f.k === "all" ? null : isLast ? { k: "all" } : { k: f.k, i: f.i + 1 };
  // Fortschritt: Spalte/Zeile einmal in Prüfung oder Schreiben komplett richtig
  const [fDone, setFDone] = useStored<Record<string, true>>("eu-tfocus", {});
  const markF = () => {
    if (f.k !== "all") setFDone((d) => ({ ...d, [tb.id + ":" + fKey(f)]: true }));
  };
  // Abschnitt fertig: im Lernpfad-Durchgang zählt erst die letzte Spalte/Zeile
  const finish = (ok: number, passed: boolean) => {
    if (passed) markF();
    if (walk) {
      if (passed && isLast) step.onDone();
    } else step.onScore(ok, n, passed);
  };

  const [bank, setBank] = useState<Chip[]>(fresh);
  const [placed, setPlaced] = useState<Record<string, Chip[]>>({});
  const [tErr, setTErr] = useState(0);
  const [graded, setGraded] = useState(false);
  const [tWrite, setTWrite] = useStored<Record<string, string>>(`eu-twrite-${tb.id}`, {});
  const [wGraded, setWGraded] = useState(false);
  const [bad, setBad] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  // Üben: nach einem Fehlversuch zeigen, wo der Begriff hingehört
  const [hint, setHint] = useState<Chip | null>(null);
  const [say, setSay] = useState("");
  const narrow = useNarrow();

  // Schreiben: was beim Neustart gelöscht wurde, für "Rückgängig"
  const [undo, setUndo] = useState<Record<string, string> | null>(null);
  const restart = () => {
    setBank(fresh());
    setPlaced({});
    setTErr(0);
    setGraded(false);
    setWGraded(false);
    setHint(null);
  };

  // Ansehen zählt sofort als erledigt; Üben, wenn alles eingeordnet ist
  useEffect(() => {
    if (view === "look") step.onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (view === "learn" && !bank.length && (!walk || isLast)) step.onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank.length]);
  // Hinweis-Feld sichtbar machen (breite Tabelle am Handy scrollt seitlich)
  useEffect(() => {
    if (hint) document.querySelector(".hintcell")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [hint]);

  const place = (r: number, c: number) => {
    const ch = bank[0];
    if (!ch) return;
    const k = r + "_" + c;
    if (view === "exam") {
      if (graded) return;
      setPlaced((p) => ({ ...p, [k]: [...(p[k] || []), ch] }));
      setBank((b) => b.slice(1));
      return;
    }
    if (ch.r === r && ch.c === c) {
      setPlaced((p) => ({ ...p, [k]: [...(p[k] || []), ch] }));
      setBank((b) => b.slice(1));
      setFlash(k);
      setHint(null);
      setSay(`Richtig: ${tb.rows[r]} · ${tb.cols[c]}`);
      setTimeout(() => setFlash((f) => (f === k ? null : f)), 650);
    } else {
      setTErr((e) => e + 1);
      setHint(ch);
      setSay(`Falsch. Gehört zu: ${tb.rows[ch.r]} · ${tb.cols[ch.c]}`);
      setBad(k);
      setShake((s) => s + 1);
      setTimeout(() => setBad((b) => (b === k ? null : b)), 450);
    }
  };

  // ---------- Ziehen mit Finger oder Maus (Pointer Events, geht auch am iPhone) ----------
  const drag = useRef({ active: false, x0: 0, y0: 0, over: null as HTMLElement | null, iv: 0, justDropped: false });
  const ghostRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current.x0 = e.clientX;
    drag.current.y0 = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId)) return;
    if (!d.active && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) {
      d.active = true;
      el.classList.add("lift");
      const g = ghostRef.current!;
      g.textContent = bank[0]?.t || "";
      g.style.width = Math.min(el.offsetWidth, 300) + "px";
      g.hidden = false;
    }
    if (!d.active) return;
    ghostRef.current!.style.transform = `translate(${e.clientX - 20}px,${e.clientY - 20}px)`;
    const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const td = under?.closest<HTMLElement>(".cell[data-r]") || null;
    if (d.over !== td) {
      d.over?.classList.remove("over");
      d.over = td;
      td?.classList.add("over");
    }
    clearInterval(d.iv);
    const ts = scrollRef.current;
    if (ts) {
      const rc = ts.getBoundingClientRect();
      const dx = e.clientX < rc.left + 40 ? -12 : e.clientX > rc.right - 40 ? 12 : 0;
      // Unten angedockte Ablage (Handy): erst oberhalb von ihr nach unten scrollen
      const tr = document.querySelector<HTMLElement>(".tables .tray");
      const docked = tr && getComputedStyle(tr).position === "fixed";
      const bottom = docked ? tr!.getBoundingClientRect().top : innerHeight;
      const dy = e.clientY < 70 ? -12 : e.clientY > bottom - 60 && e.clientY < bottom ? 12 : 0;
      if (dx || dy)
        d.iv = window.setInterval(() => {
          ts.scrollLeft += dx;
          scrollBy(0, dy);
        }, 16);
    }
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    clearInterval(d.iv);
    if (!d.active) return;
    d.active = false;
    ghostRef.current!.hidden = true;
    e.currentTarget.classList.remove("lift");
    const td = d.over;
    d.over?.classList.remove("over");
    d.over = null;
    if (td) place(+td.dataset.r!, +td.dataset.c!);
    d.justDropped = true;
    setTimeout(() => (d.justDropped = false), 0);
  };

  // ---------- Zellen ----------
  const look = view === "look";
  const ex = view === "exam";
  const done = n - bank.length;

  // Punkte aus den Daten, nicht aus dem Rendern: im Spaltenmodus ist nur eine Spalte sichtbar
  const ok = view === "write" && wGraded ? items.filter((x) => hit(tWrite[x[1] + "_" + x[2]] || "", x[3])).length : 0;
  const cellContent = (r: number, c: number) => {
    const k = r + "_" + c;
    if (view === "write") {
      const its = tb.items.filter((x) => x[1] === r && x[2] === c);
      const v = tWrite[k] || "";
      return (
        <td key={c} className="cell wcell">
          <textarea
            className="win"
            aria-label={`${tb.rows[r]} · ${tb.cols[c]}`}
            rows={Math.max(2, its.length + 1)}
            readOnly={wGraded}
            placeholder={wGraded ? "" : its.length > 1 ? its.length + " Stichworte" : "Stichwort"}
            value={v}
            onChange={(e) => {
              setUndo(null);
              setTWrite((w) => ({ ...w, [k]: e.target.value }));
            }}
          />
          {wGraded &&
            its.map((x) => {
              const h = hit(v, x[3]);
              return (
                <div key={x[0]} className={`got ${h ? "" : "miss"}`}>
                  {h ? "" : "fehlt: "}
                  {x[0]}
                </div>
              );
            })}
        </td>
      );
    }
    const list: Chip[] = look ? tb.items.filter((x) => x[1] === r && x[2] === c).map((x) => ({ t: x[0], r, c })) : placed[k] || [];
    return (
      <td
        key={c}
        className={`cell ${bad === k ? "bad" : ""} ${flash === k ? "flash" : ""} ${look ? "" : "drop"} ${
          hint && hint === bank[0] && hint.r === r && hint.c === c ? "hintcell" : ""
        }`}
        data-r={look ? undefined : r}
        data-c={look ? undefined : c}
        onClick={() => {
          if (!look && !drag.current.justDropped && bank.length) place(r, c);
        }}
        tabIndex={!look && bank.length ? 0 : undefined}
        role={!look && bank.length ? "button" : undefined}
        aria-label={!look && bank.length ? `In ${tb.rows[r]} · ${tb.cols[c]} ablegen` : undefined}
        onKeyDown={(e) => {
          if (!look && bank.length && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            place(r, c);
          }
        }}
      >
        {list.map((x, i) => {
          const right = x.r === r && x.c === c;
          const cls = ex ? (graded ? (right ? "" : "no") : "pend") : "";
          return (
            <div key={x.t + i}>
              <div className={`got ${cls}`}>
                {x.t}
                {cls === "pend" && (
                  <button
                    type="button"
                    className="rm"
                    aria-label={`${x.t} wieder rausnehmen`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlaced((p) => ({ ...p, [k]: p[k].filter((_, j) => j !== i) }));
                      setBank((b) => [x, ...b]);
                    }}
                  >
                    <Cross size={12} />
                  </button>
                )}
              </div>
              {cls === "no" && (
                <div className="fix">
                  gehört zu: {tb.rows[x.r]} · {tb.cols[x.c]}
                </div>
              )}
            </div>
          );
        })}
      </td>
    );
  };

  // Anzeige: nur die gewählte Spalte/Zeile. Eine Zeile einer breiten Tabelle am Handy wird gedreht
  // (Organe untereinander), damit nichts seitlich scrollt.
  const turn = f.k === "r" && narrow && tb.cols.length > 2;
  const idx = (a: string[]) => a.map((label, i) => ({ label, i }));
  const dRows = turn ? idx(tb.cols) : idx(tb.rows).filter((x) => f.k !== "r" || x.i === f.i);
  const dCols = turn ? [{ label: tb.rows[f.i as number], i: f.i as number }] : idx(tb.cols).filter((x) => f.k !== "c" || x.i === f.i);
  const table = (
    <div className="tscroll gl" ref={scrollRef} tabIndex={0} aria-label={`Tabelle ${tb.name}${fName ? ", " + fName : ""}`}>
      <table className={`grid g${dCols.length}`}>
        <thead>
          <tr>
            <th className="rh" scope="col">
              {turn ? "" : tb.corner}
            </th>
            {dCols.map((c) => (
              <th key={c.label} scope="col">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dRows.map((rw) => (
            <tr key={rw.label}>
              <th className="rh" scope="row">
                {rw.label}
              </th>
              {dCols.map((c) => (turn ? cellContent(c.i, rw.i) : cellContent(rw.i, c.i)))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const nextBtn = step.active && (!walk || isLast) && (
    <button type="button" className="pill" onClick={step.onNext}>
      Nächster Schritt
    </button>
  );
  // Nach einer fertigen Spalte/Zeile: zur nächsten, nach der letzten zur ganzen Tabelle
  const goF = (to: Focus) => onRoute(tb.id, view, fKey(to) || undefined);
  const nextFBtn = nextF && !(walk && isLast) && (
    <button type="button" className="pill" onClick={() => goF(nextF)}>
      {nextF.k === "all" ? "Jetzt ganze Tabelle" : `Nächste ${fWord}: ${nextF.k === "c" ? tb.cols[nextF.i] : tb.rows[nextF.i]}`}
    </button>
  );

  const chip = bank[0] && (
    <>
      <div
        key={shake}
        className={`chip big ${shake && bad ? "shake" : ""}`}
        role="note"
        aria-label={`Begriff: ${bank[0].t}. Ziehe ihn in ein Feld oder wähle ein Feld der Tabelle.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        {bank[0].t}
      </div>
      {hint && hint === bank[0] && !ex && (
        <p className="hintline">
          Gehört zu: <b>{tb.rows[hint.r]}</b> · <b>{tb.cols[hint.c]}</b>
        </p>
      )}
      <p className="mini">
        {ex
          ? "Ohne Hilfe: Du siehst erst am Ende, was stimmt. Mit dem Kreuz nimmst du einen Begriff wieder raus."
          : "Ins richtige Feld tippen oder den Begriff reinziehen."}
      </p>
    </>
  );

  let tray: React.ReactNode = null;
  if (view === "learn") {
    tray = bank.length ? (
      chip
    ) : (
      <div className="trayend">
        <p className="done1">
          <b>{fWord} komplett.</b> {tErr ? `${tErr} Fehlversuche.` : "Ohne Fehlversuch."}
        </p>
        <div className="btns">
          {nextFBtn}
          {nextBtn}
        </div>
      </div>
    );
  } else if (ex) {
    if (bank.length) tray = chip;
    else if (!graded)
      tray = (
        <>
          <p className="mini top">Alles eingetragen. Noch was ändern? Mit dem Kreuz nimmst du einen Begriff wieder raus.</p>
          <button
            type="button"
            className="pill"
            onClick={() => {
              const wrong = Object.entries(placed).flatMap(([k, a]) => a.filter((x) => x.r + "_" + x.c !== k)).length;
              setGraded(true);
              finish(n - wrong, wrong === 0);
              scrollTo({ top: 0 });
            }}
          >
            Auswerten
          </button>
        </>
      );
    else {
      const wrong = Object.entries(placed).flatMap(([k, a]) => a.filter((x) => x.r + "_" + x.c !== k)).length;
      tray = (
        <>
          <div className="score num">
            {n - wrong} von {n}
          </div>
          <p className="mini">
            {wrong ? "Rot durchgestrichen ist falsch, darunter steht, wo es hingehört." : f.k === "all" ? "Alles richtig. Die Aufgabe sitzt." : `Alles richtig. Die ${fWord} sitzt.`}
          </p>
          <div className="btns">
            {wrong > 0 && (
              <button
                type="button"
                className="pill"
                onClick={() => {
                  const back: Chip[] = [];
                  const keep: Record<string, Chip[]> = {};
                  for (const [k, a] of Object.entries(placed)) {
                    keep[k] = a.filter((x) => (x.r + "_" + x.c === k ? true : (back.push(x), false)));
                  }
                  setPlaced(keep);
                  setBank(back);
                  setGraded(false);
                }}
              >
                Falsche nochmal eintragen
              </button>
            )}
            {!wrong && nextFBtn}
            {!wrong && nextBtn}
          </div>
        </>
      );
    }
  }

  const tableEl = table;
  // Ein Klick, egal in welchem Zustand: Auswahl neu mischen bzw. Felder der Auswahl leeren
  const resetNow = () => {
    restart();
    if (view === "write") {
      const keep = Object.fromEntries(Object.entries(tWrite).filter(([k]) => !inF(+k.split("_")[0], +k.split("_")[1])));
      if (Object.keys(keep).length !== Object.keys(tWrite).length) setUndo(tWrite);
      setTWrite(keep);
    }
    setSay(view === "write" ? "Felder geleert" : "Neu gemischt");
  };
  if (view === "write") {
    tray = !wGraded ? (
      <>
        <p className="mini top">Schreib in jedes Feld die Stichworte. Mehrere einfach mit Komma. Im Feld steht, wie viele rein müssen.</p>
        <button
          type="button"
          className="pill"
          onClick={() => {
            let got = 0;
            for (const x of items) if (hit(tWrite[x[1] + "_" + x[2]] || "", x[3])) got++;
            setWGraded(true);
            finish(got, got === n);
            scrollTo({ top: 0 });
          }}
        >
          Auswerten
        </button>
      </>
    ) : (
      <>
        <div className="score num">
          {ok} von {n}
        </div>
        <p className="mini">Grün ist drin. Rot fehlt, das Stichwort steht da. Rechtschreibung ist fast egal.</p>
        <div className="btns">
          <button type="button" className="pill" onClick={() => setWGraded(false)}>
            Weiter verbessern
          </button>
          {ok === n && nextFBtn}
          {ok === n && nextBtn}
        </div>
      </>
    );
  }

  return (
    <div className="tables" data-focus={fKey(f)}>
      {step.active ? (
        <p className="tctx muted">
          {tb.name} · {VIEWS.find((v) => v.v === view)!.label}
        </p>
      ) : (
        <div className="tctrl">
          <Seg label="Tabelle" options={TABLES.map((t) => ({ v: t.id, label: t.name }))} value={tb.id} onChange={(v) => onRoute(v, view)} />
          <Seg label="Modus" options={VIEWS} value={view} onChange={(v) => onRoute(tb.id, v, focus)} />
        </div>
      )}
      {(!step.active || walk) && <FocusPick tb={tb} f={f} walk={walk} done={fDone} onPick={goF} />}
      {tray && (
        <Glass className="tray">
          <div className="trayrow">
            {bank[0] && view !== "write" ? (
              <span className="cnt num">
                {done} von {n}
                {ex ? " eingetragen" : ""}
              </span>
            ) : (
              <span />
            )}
            <span className="tacts">
              {bank.length > 1 && view !== "write" && (
                <button type="button" className="link" onClick={() => setBank((b) => [...b.slice(1), b[0]])}>
                  Später
                </button>
              )}
              {undo ? (
                <button type="button" className="link" onClick={() => (setTWrite(undo), setUndo(null))}>
                  Rückgängig
                </button>
              ) : (
                <button type="button" className="link treset" onClick={resetNow}>
                  <Reset size={15} />
                  Neu starten
                </button>
              )}
            </span>
          </div>
          {tray}
        </Glass>
      )}
      {look && step.active && (
        <div className="btns">
          <button type="button" className="pill" onClick={step.onNext}>
            Gelesen, nächster Schritt
          </button>
        </div>
      )}
      {tableEl}
      <p className="sr" aria-live="polite">
        {say}
      </p>
      <div ref={ghostRef} className="chip big ghost" hidden aria-hidden="true" />
    </div>
  );
}

// Auswahl "Lernen": erste Reihe ganze Tabelle + Spalten, zweite Reihe Zeilen
function FocusPick({
  tb,
  f,
  walk,
  done,
  onPick,
}: {
  tb: (typeof TABLES)[number];
  f: Focus;
  walk: boolean;
  done: Record<string, true>;
  onPick: (f: Focus) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const opts: { f: Focus; label: string; row: 0 | 1 }[] = [
    ...(walk ? [] : [{ f: { k: "all" } as Focus, label: "Ganze Tabelle", row: 0 as const }]),
    ...(!walk || f.k === "c" ? tb.cols.map((label, i) => ({ f: { k: "c", i } as Focus, label, row: 0 as const })) : []),
    ...(!walk || f.k === "r" ? tb.rows.map((label, i) => ({ f: { k: "r", i } as Focus, label, row: 1 as const })) : []),
  ];
  const cur = opts.findIndex((o) => fKey(o.f) === fKey(f));
  const btn = (o: (typeof opts)[number], j: number) => {
    const on = j === cur;
    const ok = o.f.k !== "all" && done[tb.id + ":" + fKey(o.f)];
    return (
      <button
        type="button"
        role="radio"
        key={o.label + j}
        aria-checked={on}
        tabIndex={on || (cur < 0 && j === 0) ? 0 : -1}
        className={`chip fchip ${on ? "sel" : ""}`}
        onClick={() => !on && onPick(o.f)}
        onKeyDown={(e) => {
          const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const k = (j + d + opts.length) % opts.length;
          ref.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[k]?.focus();
        }}
      >
        {o.label}
        {ok && (
          <span className="fok" aria-label="schon komplett richtig">
            <Check size={12} />
          </span>
        )}
      </button>
    );
  };
  const rows = [0, 1].map((r) => opts.map((o, j) => [o, j] as const).filter(([o]) => o.row === r)).filter((r) => r.length);
  return (
    <div className="fpick" ref={ref} role="radiogroup" aria-label="Lernen">
      <span className="flab">Lernen</span>
      {rows.map((r, i) => (
        <div className="frow2" key={i}>
          {r.map(([o, j]) => btn(o, j))}
        </div>
      ))}
    </div>
  );
}

// Schmaler Bildschirm (Handy): Tabellen mit vielen Spalten spaltenweise
function useNarrow() {
  const q = "(max-width: 600px)";
  const [m, setM] = useState(() => typeof matchMedia !== "undefined" && matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}
