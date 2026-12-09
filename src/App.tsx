import { useCallback, useEffect, useMemo, useState } from "react";
import { QUIZZES, flatSteps, type FlatStep, type Route } from "./data";
import type { Exam, PracticeItem } from "./exams/types";
import { customRaw, examById, saveCustom, setCur } from "./exams";
import { useStored } from "./lib/util";
import { Glass } from "./components/Glass";
import { Seg } from "./components/Seg";
import { ChevronLeft, ChevronRight } from "./components/Icons";
import { Path } from "./views/Path";
import { Quiz } from "./views/Quiz";
import { Tables } from "./views/Tables";
import { Faces } from "./views/Faces";
import { Write } from "./views/Write";
import { MapExam } from "./views/MapExam";
import { List } from "./views/List";
import { Drill } from "./views/Drill";
import { Sheets, SheetStep } from "./views/Sheet";
import { CheckList } from "./views/CheckList";
import { Home } from "./views/Home";

export type StepCtx = {
  active: boolean;
  /** Übungsschritt geschafft (Haken). */
  onDone: () => void;
  /** Ergebnis einer Aufgabe mit Punkten. Haken nur, wenn bestanden. */
  onScore: (ok: number, n: number, passed: boolean) => void;
  onNext: () => void;
};
export type Score = { ok: number; n: number };

const APP = "Prüfungen lernen";
const examOfHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, "").split("/")[0] || "");

export default function App() {
  const [id, setId] = useState(examOfHash);
  useEffect(() => {
    const on = () => {
      setId(examOfHash());
      window.scrollTo({ top: 0 });
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const exam = id ? examById(id) : undefined;

  useEffect(() => {
    document.documentElement.dataset.accent = exam ? exam.accent : "home";
    document.title = exam ? `${exam.subject} · ${APP}` : APP;
    if (!exam) document.documentElement.dataset.view = "home";
  }, [exam]);

  if (!exam)
    return (
      <main className="wrap home-wrap">
        <header className="top">
          <h1>{APP}</h1>
        </header>
        <Home />
        <Footer
          label="Alles löschen"
          ask="Alles löschen? Fortschritt aller Prüfungen, Fehlerlisten, Texte, Fotos und selbst angelegte Prüfungen sind dann weg."
          prefixes={["eu-", "fr-u2-", "pl-", ...customRaw().map((x) => x.id + "-")]}
        />
      </main>
    );
  return <ExamView key={exam.id} exam={exam} />;
}

function Footer({ label, ask, prefixes }: { label: string; ask: string; prefixes: string[] }) {
  return (
    <footer className="foot">
      <button
        type="button"
        className="pill sec danger"
        onClick={() => {
          if (!confirm(ask)) return;
          Object.keys(localStorage)
            .filter((k) => prefixes.some((p) => k.startsWith(p)))
            .forEach((k) => localStorage.removeItem(k));
          // Neu laden setzt jeden offenen Zustand zurück
          location.reload();
        }}
      >
        {label}
      </button>
    </footer>
  );
}

type Tab = "path" | "check" | "ueben" | "sheet";
const TABS: { v: Tab; label: string }[] = [
  { v: "path", label: "Lernpfad" },
  { v: "check", label: "Check" },
  { v: "ueben", label: "Üben" },
  { v: "sheet", label: "Lernzettel" },
];

// Ort in der Prüfung steht in der Adresse: #/fr-u2/ueben/subj, #/fr-u2/path/f1b, #/fr-u2/check.
// So gehen Zurück-Geste und Neuladen nicht verloren.
type Loc = { tab: Tab; route: Route; practice: PracticeItem | null; step: FlatStep | null };
const TAB_OF: Record<string, Tab> = { lernpfad: "path", check: "check", ueben: "ueben", lernzettel: "sheet" };
const SLUG: Record<Tab, string> = { path: "lernpfad", check: "check", ueben: "ueben", sheet: "lernzettel" };
function parseLoc(exam: Exam, steps: FlatStep[]): Loc {
  const [, a = "", b = ""] = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
  const home: Loc = { tab: TAB_OF[a] || "path", route: { kind: "path" }, practice: null, step: null };
  if (a === "lernpfad" && b) {
    const st = steps.find((x) => x.id === b && x.route);
    if (st) return { tab: "path", route: st.route!, practice: null, step: st };
  }
  if (a === "ueben" && b) {
    const it = (exam.practice || []).flatMap((g) => g.items).find((x) => x.v === b);
    if (it) return { tab: "ueben", route: it.route, practice: it, step: null };
  }
  return home;
}

function ExamView({ exam }: { exam: Exam }) {
  setCur(exam);
  const STEPS = useMemo(() => flatSteps(exam.path), [exam]);
  const [loc, setLoc] = useState<Loc>(() => parseLoc(exam, STEPS));
  const { tab, practice } = loc;
  const curStep = loc.step;
  const [route, setRoute] = useState<Route>(loc.route);
  const [done, setDone] = useStored<Record<string, 1>>(exam.store + "path", {});
  const [scores, setScores] = useStored<Record<string, Score>>(exam.store + "score", {});

  useEffect(() => {
    const on = () => {
      const l = parseLoc(exam, STEPS);
      setLoc(l);
      setRoute(l.route);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, [exam, STEPS]);

  // Adresse setzen und sofort anwenden (hashchange kommt erst später und ändert dann nichts mehr)
  const nav = useCallback(
    (...parts: string[]) => {
      const h = "#/" + [exam.id, ...parts].map(encodeURIComponent).join("/");
      if (location.hash !== h) location.hash = h;
      const l = parseLoc(exam, STEPS);
      setLoc(l);
      setRoute(l.route);
      window.scrollTo({ top: 0 });
    },
    [exam, STEPS],
  );

  const mark = useCallback((sid: string) => setDone((d) => (d[sid] ? d : { ...d, [sid]: 1 })), [setDone]);

  const runStep = useCallback(
    (st: FlatStep) => {
      if (st.link) {
        window.open(st.link, "_blank", "noopener");
        mark(st.id);
        return false;
      }
      nav("lernpfad", st.id);
      return true;
    },
    [nav, mark],
  );

  const toPath = useCallback(() => nav(), [nav]);

  const nextStep = useCallback(() => {
    if (!curStep) return;
    let i = STEPS.findIndex((x) => x.id === curStep.id) + 1;
    while (STEPS[i] && !runStep(STEPS[i])) i++;
    if (!STEPS[i]) toPath();
  }, [curStep, runStep, toPath, STEPS]);

  // Üben zählt auch für den Lernpfad: gleiche Übung wie ein Pfad-Schritt (ohne Prüfung) → Haken
  const twins = useMemo(
    () => (practice ? STEPS.filter((x) => !x.exam && x.route && JSON.stringify(x.route) === JSON.stringify(practice.route)) : []),
    [practice, STEPS],
  );
  const step: StepCtx = useMemo(
    () => ({
      active: !!curStep,
      onDone: () => (curStep ? mark(curStep.id) : twins.forEach((x) => mark(x.id))),
      onScore: (ok, n, passed) => {
        if (!curStep) return;
        setScores((sc) => ({ ...sc, [curStep.id]: { ok, n } }));
        if (passed) mark(curStep.id);
      },
      onNext: nextStep,
    }),
    [curStep, mark, nextStep, setScores, twins],
  );

  const switchTab = (t: Tab) => (t === "path" ? nav() : nav(SLUG[t]));
  const openPractice = (it: PracticeItem) => nav("ueben", it.v);
  const openSheet = (id: string) => {
    nav("lernzettel");
    setTimeout(() => document.getElementById("t-" + id)?.scrollIntoView({ behavior: "smooth" }), 120);
  };

  const viewKey = JSON.stringify(route) + (curStep?.id || "");
  const inMode = route.kind !== "path";
  const wide =
    route.kind === "table"
      ? route.tid === "tk" || route.tid === "ft1"
        ? "mid"
        : "wide"
      : route.kind === "list" || route.kind === "map" || (tab === "sheet" && !inMode)
        ? "mid"
        : "";

  useEffect(() => {
    document.documentElement.dataset.view = inMode ? route.kind : tab;
  }, [route.kind, tab, inMode]);

  let view: React.ReactNode = null;
  switch (route.kind) {
    case "quiz":
      view = (
        <Quiz
          key={viewKey}
          def={QUIZZES[route.id]}
          flip={!!route.flip}
          typing={!!route.typing}
          onFlip={() => setRoute({ ...route, flip: !route.flip })}
          onTyping={(t) => setRoute({ ...route, typing: t })}
          step={step}
        />
      );
      break;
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
      view = <Write key={viewKey} step={step} def={exam.write} />;
      break;
    case "map":
      view = <MapExam key={viewKey} step={step} />;
      break;
    case "list":
      view = <List key={viewKey} step={step} />;
      break;
    case "sheet": {
      const t = exam.topics?.find((x) => x.id === route.topic);
      view = t ? <SheetStep key={viewKey} topic={t} step={step} /> : null;
      break;
    }
    case "drill": {
      const def = exam.modes?.[route.mode];
      view = def ? (
        <Drill
          key={viewKey}
          id={route.mode}
          def={def}
          exam={!!route.exam}
          rev={!!route.rev}
          typing={!!route.typing}
          onOpts={(o) => setRoute({ ...route, ...o })}
          step={step}
        />
      ) : null;
      break;
    }
  }

  const stepIdx = curStep ? curStep.blatt.steps.findIndex((x) => x.id === curStep.id) : -1;
  const empty = !!exam.custom || !exam.path.length;

  return (
    <main className={`wrap ${wide}`}>
      {!curStep && !inMode ? (
        <header className="ehead">
          <a className="link back" href="#/">
            <ChevronLeft size={16} /> Alle Prüfungen
          </a>
          <h1>
            <span className="esub">{exam.subject}</span>
            {exam.topic}
          </h1>
        </header>
      ) : (
        <h1 className="sr">
          {exam.subject} · {exam.topic}
        </h1>
      )}

      {empty ? (
        <EmptyExam exam={exam} />
      ) : curStep ? (
        <Glass className="stepbar" as="nav">
          <button type="button" className="link" onClick={toPath}>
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
      ) : inMode && practice ? (
        <nav className="mback" aria-label="Zurück">
          <button type="button" className="link" onClick={() => switchTab("ueben")}>
            <ChevronLeft size={16} /> Üben
          </button>
          <b>{practice.label}</b>
        </nav>
      ) : (
        <nav className="nav" aria-label="Bereiche">
          <Glass liquid={{ radius: 22, height: 48 }} className="navglass">
            <Seg label="Bereich" className="navseg n4" options={TABS} value={tab} onChange={switchTab} />
          </Glass>
        </nav>
      )}

      {!empty && (
        <div className="view" key={viewKey + tab}>
          {inMode ? (
            view
          ) : tab === "path" ? (
            <Path exam={exam} done={done} scores={scores} onRun={runStep} onLink={mark} />
          ) : tab === "check" ? (
            <CheckList topics={exam.topics || []} onOpen={openSheet} />
          ) : tab === "ueben" ? (
            <PracticeMenu exam={exam} onOpen={openPractice} />
          ) : (
            <Sheets topics={exam.topics || []} overview={exam.overview} />
          )}
        </div>
      )}

      {route.kind === "quiz" && <p className="hint">Tasten 1–4 zum Antworten · Klick oder Enter überspringt die Pause</p>}

      {!inMode && !curStep && (
      <Footer
        label={`${exam.subject} löschen`}
        ask={`Alles von ${exam.subject} löschen? Haken, Punkte, Fehler, Texte${exam.id === "eu" ? ", das Arbeitsblatt und deine Fotos" : ""} sind dann weg.`}
        prefixes={[exam.store]}
      />
      )}
    </main>
  );
}

function PracticeMenu({ exam, onOpen }: { exam: Exam; onOpen: (it: PracticeItem) => void }) {
  return (
    <div className="pmenu">
      {(exam.practice || []).map((g) => (
        <section className="psec" key={g.label} aria-label={g.label}>
          <div className="phead">
            <h3>{g.label}</h3>
          </div>
          <Glass className="list steps">
            {g.items.map((it) => (
              <button key={it.v} type="button" className="srow" onClick={() => onOpen(it)}>
                <span className="st">
                  {it.label}
                  {it.d && <small>{it.d}</small>}
                </span>
                <ChevronRight size={16} className="chev" />
              </button>
            ))}
          </Glass>
        </section>
      ))}
    </div>
  );
}

function EmptyExam({ exam }: { exam: Exam }) {
  return (
    <Glass className="empty">
      <h2 className="h2">Inhalte kommen noch</h2>
      <p className="muted">Die Inhalte kommen als Datei dazu. Daraus entstehen dann Lernpfad, Check, Übungen und Lernzettel.</p>
      {exam.custom && (
        <button
          type="button"
          className="pill sec danger"
          onClick={() => {
            if (!confirm(`${exam.subject} · ${exam.topic} entfernen?`)) return;
            saveCustom(customRaw().filter((x) => x.id !== exam.id));
            Object.keys(localStorage)
              .filter((k) => k.startsWith(exam.store))
              .forEach((k) => localStorage.removeItem(k));
            location.hash = "#/";
          }}
        >
          Prüfung entfernen
        </button>
      )}
    </Glass>
  );
}
