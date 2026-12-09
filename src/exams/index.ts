import { EXAM_EU, TABLES, KTAB } from "../data";
import frJson from "./fr-u2.json";
import type { Exam, Table } from "./types";
import { load, save } from "../lib/util";

export const EXAM_FR = frJson as unknown as Exam;
export const BUILTIN: Exam[] = [EXAM_EU, EXAM_FR];

// Vom Nutzer angelegte Prüfungen (Inhalte kommen später als Datei)
const KEY = "pl-exams";
export type NewExam = { id: string; subject: string; topic: string; date: string };
export const loadCustom = (): Exam[] =>
  load<NewExam[]>(KEY, []).map((x) => ({ ...x, store: x.id + "-", accent: "custom", path: [], custom: true }));
export const saveCustom = (list: NewExam[]) => save(KEY, list);
export const customRaw = () => load<NewExam[]>(KEY, []);

export const allExams = (): Exam[] => [...BUILTIN, ...loadCustom()];
export const examById = (id: string) => allExams().find((e) => e.id === id);

// Die gerade offene Prüfung. Bausteine lesen daraus Speicher-Präfix und Tabellen.
let cur: Exam = EXAM_EU;
export const setCur = (e: Exam) => {
  cur = e;
};
export const curExam = () => cur;
/** localStorage-Schlüssel der offenen Prüfung, EU behält "eu-…" (alter Fortschritt bleibt). */
export const sk = (name: string) => cur.store + name;

export const allTables = (): Table[] => [...TABLES, KTAB, ...(cur.tables || [])];

// Tage bis zur Prüfung (heute = 0, negativ = vorbei)
export const daysTo = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 864e5);
};
export const fmtDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "long" });
};
export const countdown = (date: string) => {
  const d = daysTo(date);
  return d < 0 ? "vorbei" : d === 0 ? "heute" : d === 1 ? "morgen" : `noch ${d} Tage`;
};
