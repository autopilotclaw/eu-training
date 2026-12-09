import { useState } from "react";
import { allExams, countdown, customRaw, daysTo, fmtDate, saveCustom } from "../exams";
import type { Exam } from "../exams/types";
import { flatSteps } from "../data";
import { load } from "../lib/util";
import { Glass } from "../components/Glass";
import { ChevronRight, Plus } from "../components/Icons";

// Fortschritt = Haken aus dem Lernpfad
const progress = (e: Exam) => {
  const steps = flatSteps(e.path);
  if (!steps.length) return null;
  const done = load<Record<string, 1>>(e.store + "path", {});
  return Math.round((steps.filter((s) => done[s.id]).length / steps.length) * 100);
};

function Ring({ p }: { p: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width="56" height="56" viewBox="0 0 56 56" role="img" aria-label={`${p} Prozent geschafft`}>
      <circle cx="28" cy="28" r={r} className="ring-bg" />
      <circle cx="28" cy="28" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} transform="rotate(-90 28 28)" />
      <text x="28" y="28" dy="0.35em" textAnchor="middle" className="ring-t">
        {p}%
      </text>
    </svg>
  );
}

function ExamCard({ e, hero, badge }: { e: Exam; hero?: boolean; badge?: boolean }) {
  const p = progress(e);
  const d = daysTo(e.date);
  return (
    <a className={`ecard ${hero ? "hero" : ""}`} data-accent={e.accent} href={"#/" + e.id}>
      <Glass className="ecard-in">
        <span className="ebar" aria-hidden="true" />
        <span className="emain">
          <span className="esub">
            {e.subject}
            {badge && <span className="enext">Als Nächstes</span>}
          </span>
          <span className="etopic">{e.topic}</span>
          <span className="edate">
            {fmtDate(e.date)} · <b className={d <= 2 ? "soon" : ""}>{countdown(e.date)}</b>
          </span>
        </span>
        {p === null ? <span className="enone">Inhalte kommen noch</span> : <Ring p={p} />}
        <ChevronRight size={18} className="chev" />
      </Glass>
    </a>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const ok = subject.trim() && topic.trim() && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    const id = "x" + Date.now().toString(36);
    saveCustom([...customRaw(), { id, subject: subject.trim(), topic: topic.trim(), date }]);
    onDone();
  };
  return (
    <form onSubmit={submit}>
    <Glass className="addform">
      <h3>Neue Prüfung</h3>
      <label>
        <span>Name</span>
        <input className="kin" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="z. B. Unité 3" autoComplete="off" />
      </label>
      <label>
        <span>Fach</span>
        <input className="kin" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="z. B. Englisch" autoComplete="off" />
      </label>
      <label>
        <span>Datum</span>
        <input className="kin" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <p className="mini">Die Inhalte kommen später als Datei dazu.</p>
      <div className="btns">
        <button type="submit" className="pill" disabled={!ok}>
          Hinzufügen
        </button>
        <button type="button" className="link" onClick={onDone}>
          Abbrechen
        </button>
      </div>
    </Glass>
    </form>
  );
}

export function Home() {
  const [adding, setAdding] = useState(false);
  const [, setTick] = useState(0);
  const list = allExams().sort((a, b) => a.date.localeCompare(b.date));
  const up = list.filter((e) => daysTo(e.date) >= 0);
  const past = list.filter((e) => daysTo(e.date) < 0).reverse();

  return (
    <div className="home">
      {up.length ? (
        <>
          <ExamCard e={up[0]} hero badge={up.length > 1} />
          {up.slice(1).map((e) => (
            <ExamCard key={e.id} e={e} />
          ))}
        </>
      ) : (
        <p className="muted">Keine Prüfung geplant. Füg unten eine hinzu.</p>
      )}

      {adding ? (
        <AddForm
          onDone={() => {
            setAdding(false);
            setTick((t) => t + 1);
          }}
        />
      ) : (
        <button type="button" className="pill sec addbtn" onClick={() => setAdding(true)}>
          <Plus size={16} /> Neue Prüfung hinzufügen
        </button>
      )}

      {past.length > 0 && (
        <section className="past" aria-labelledby="h-past">
          <h2 id="h-past" className="sh">
            Vorbei
          </h2>
          <Glass className="list">
            {past.map((e) => (
              <a key={e.id} className="srow prow" href={"#/" + e.id}>
                <span className="st">
                  {e.subject} · {e.topic}
                  <small>{fmtDate(e.date)}</small>
                </span>
                {progress(e) !== null && <span className="num muted">{progress(e)} %</span>}
                <ChevronRight size={16} className="chev" />
              </a>
            ))}
          </Glass>
        </section>
      )}
    </div>
  );
}
