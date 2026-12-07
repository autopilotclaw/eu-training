import { useCallback, useEffect, useMemo, useState } from "react";
import { NAV, QUIZZES, STEPS, type FlatStep, type Route } from "./data";
import { useStored } from "./lib/util";
import { Glass } from "./components/Glass";
import { Seg } from "./components/Seg";
import { ChevronLeft } from "./components/Icons";
import { Path } from "./views/Path";
import { Quiz } from "./views/Quiz";
import { Tables } from "./views/Tables";
import { Faces } from "./views/Faces";
import { Write } from "./views/Write";
import { MapExam } from "./views/MapExam";
import { List } from "./views/List";

export type StepCtx = {
  active: boolean;
  /** Übungsschritt geschafft (Haken). */
  onDone: () => void;
  /** Ergebnis einer Aufgabe mit Punkten. Haken nur, wenn bestanden. */
  onScore: (ok: number, n: number, passed: boolean) => void;
  onNext: () => void;
};
export type Score = { ok: number; n: number };

type Group = (typeof NAV)[number]["n"];

const groupOf = (r: Route): Group => {
  if (r.kind === "quiz") return ["hs", "kq", "ka", "st"].includes(r.id) ? "Länder" : "EU-Organe";
  if (r.kind === "table" && r.tid === "tk") return "Länder";
  if (r.kind === "table" || r.kind === "faces") return "EU-Organe";
  return "Lernpfad";
};
const subOf = (r: Route) =>
  r.kind === "quiz" ? r.id : r.kind === "table" ? (r.tid === "tk" ? "kt" : "tb") : r.kind === "faces" ? "fa" : "";
const routeOfSub = (id: string): Route =>
  id === "tb"
    ? { kind: "table", tid: "t1", view: "learn" }
    : id === "kt"
      ? { kind: "table", tid: "tk", view: "look" }
      : id === "fa"
        ? { kind: "faces" }
        : { kind: "quiz", id };

const SUBS: Record<string, { v: string; label: string }[]> = {
  Länder: [
    { v: "hs", label: "EU-Städte" },
    { v: "kq", label: "Kandidat?" },
    { v: "ka", label: "Kand.-Städte" },
    { v: "st", label: "Mitglied?" },
    { v: "kt", label: "Kand.-Tabelle" },
  ],
  "EU-Organe": [
    { v: "pe", label: "Personen" },
    { v: "in", label: "Begriffe" },
    { v: "tb", label: "Tabellen" },
    { v: "fa", label: "Gesichter" },
  ],
};

export default function App() {
  const [route, setRoute] = useState<Route>({ kind: "path" });
  const [curStep, setCurStep] = useState<FlatStep | null>(null);
  const [done, setDone] = useStored<Record<string, 1>>("eu-path", {});
  const [scores, setScores] = useStored<Record<string, Score>>("eu-score", {});

  const go = useCallback((r: Route, step: FlatStep | null = null) => {
    setCurStep(step);
    setRoute(r);
    window.scrollTo({ top: 0 });
  }, []);

  const mark = useCallback((id: string) => setDone((d) => (d[id] ? d : { ...d, [id]: 1 })), [setDone]);

  const runStep = useCallback(
    (st: FlatStep) => {
      if (st.link) {
        window.open(st.link, "_blank", "noopener");
        mark(st.id);
        return false;
      }
      go(st.route!, st);
      return true;
    },
    [go, mark],
  );

  const nextStep = useCallback(() => {
    if (!curStep) return;
    let i = STEPS.findIndex((x) => x.id === curStep.id) + 1;
    while (STEPS[i] && !runStep(STEPS[i])) i++;
    if (!STEPS[i]) go({ kind: "path" });
  }, [curStep, runStep, go]);

  const step: StepCtx = useMemo(
    () => ({
      active: !!curStep,
      onDone: () => curStep && mark(curStep.id),
      onScore: (ok, n, passed) => {
        if (!curStep) return;
        setScores((sc) => ({ ...sc, [curStep.id]: { ok, n } }));
        if (passed) mark(curStep.id);
      },
      onNext: nextStep,
    }),
    [curStep, mark, nextStep, setScores],
  );

  const group = groupOf(route);
  const sub = subOf(route);
  const viewKey = JSON.stringify(route) + (curStep?.id || "");
  const wide = route.kind === "table" ? (route.tid === "tk" ? "mid" : "wide") : route.kind === "list" || route.kind === "map" ? "mid" : "";

  useEffect(() => {
    document.documentElement.dataset.view = route.kind;
  }, [route.kind]);

  let view: React.ReactNode;
  switch (route.kind) {
    case "path":
      view = (
        <Path
          done={done}
          scores={scores}
          onRun={runStep}
          onLink={mark}
        />
      );
      break;
    case "quiz": {
      const def = QUIZZES[route.id];
      view = (
        <Quiz
          key={viewKey}
          def={def}
          flip={!!route.flip}
          typing={!!route.typing}
          onFlip={() => setRoute({ ...route, flip: !route.flip })}
          onTyping={(t) => setRoute({ ...route, typing: t })}
          step={step}
        />
      );
      break;
    }
    case "table":
      view = (
        <Tables
          key={viewKey}
          tid={route.tid}
          view={route.view}
          focus={route.focus}
          onRoute={(tid, v, focus) => setRoute({ kind: "table", tid, view: v, ...(focus ? { focus } : {}) })}
          step={step}
        />
      );
      break;
    case "faces":
      view = <Faces key={viewKey} step={step} />;
      break;
    case "write":
      view = <Write key={viewKey} step={step} />;
      break;
    case "map":
      view = <MapExam key={viewKey} step={step} />;
      break;
    case "list":
      view = <List key={viewKey} step={step} />;
      break;
  }

  const stepIdx = curStep ? curStep.blatt.steps.findIndex((x) => x.id === curStep.id) : -1;

  return (
    <main className={`wrap ${wide}`}>
      {route.kind === "path" && !curStep ? (
        <header className="top">
          <h1>EU-Training</h1>
        </header>
      ) : (
        <h1 className="sr">EU-Training</h1>
      )}

      {curStep ? (
        <Glass className="stepbar" as="nav">
          <button type="button" className="link" onClick={() => go({ kind: "path" })}>
            <ChevronLeft size={16} /> Lernpfad
          </button>
          <div className="sb">
            <span>
              {curStep.blatt.title} · Schritt {stepIdx + 1} von {curStep.blatt.steps.length}
            </span>
            <b>{curStep.n}</b>
          </div>
          <button type="button" className="link" onClick={nextStep}>
            Überspringen
          </button>
        </Glass>
      ) : (
        <nav className="nav" aria-label="Bereiche">
          <Glass liquid={{ radius: 22, height: 48 }} className="navglass">
            <Seg
              label="Bereich"
              className="navseg"
              options={NAV.map((g) => ({ v: g.n, label: g.n }))}
              value={group}
              onChange={(g) => go(g === "Lernpfad" ? { kind: "path" } : routeOfSub(NAV.find((x) => x.n === g)!.ids[0]))}
            />
          </Glass>
        </nav>
      )}
      {!curStep && group !== "Lernpfad" && (
        <Seg label="Modus" className={`subseg n${SUBS[group].length}`} options={SUBS[group]} value={sub} onChange={(v) => go(routeOfSub(v))} />
      )}

      <div className="view" key={viewKey}>
        {view}
      </div>

      {route.kind === "quiz" && <p className="hint">Tasten 1–4 zum Antworten · Klick oder Enter überspringt die Pause</p>}

      <footer className="foot">
        <button
          type="button"
          className="pill sec danger"
          onClick={() => {
            if (!confirm("Alles löschen? Haken, Punkte, Fehler, alle Tabellen, Texte, das Arbeitsblatt und deine Fotos sind dann weg.")) return;
            // Alles von dieser Seite, auch die Fotos. Neu laden setzt jeden offenen Zustand zurück.
            Object.keys(localStorage)
              .filter((k) => k.startsWith("eu-"))
              .forEach((k) => localStorage.removeItem(k));
            location.href = location.pathname;
          }}
        >
          Alles löschen
        </button>
      </footer>
    </main>
  );
}
