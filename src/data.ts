// Alle Inhalte 1:1 aus EU-Training-Vorlage.html. Keine Fakten oder Stichworte ändern.

export type Item = { a: string; b: string; t: string; img?: string };

const mk = (rows: (string | undefined)[][]): Item[] =>
  rows.map(([a, b, t]) => ({ a: a!, b: b!, t: t || "" }));

import euJson from "./exams/eu.json";
import type { Blatt, Exam, Route, Step, Table, TItem, TView } from "./exams/types";
export type { Blatt, Route, Step, Table, TItem, TView };

// EU-Inhalte kommen aus src/exams/eu.json. Diese Datei leitet daraus die Listen ab, die die EU-Bausteine brauchen.
type Row = [string, string, string?];
type EuData = {
  states: Row[];
  cand: Row[];
  kqExtra: Row[];
  statusExtra: Row[];
  persons: Row[];
  groups: string[][];
  traps: Record<string, string[]>;
  alt: Record<string, string[]>;
  tables: Table[];
  kTable: { rows: [string, string, string][]; groups: { label: string; from: number; to: number }[]; mnemo: string; trap: string; note: string; alt: Record<string, string[]> };
  quizzes: Record<string, Omit<QuizDef, "set"> & { set: string }>;
  codes: Record<string, string>;
  write: { task: string; checks: { label: string; re: string; flags: string }[]; model: string[] };
  mapExtra: MapRow[];
  notEu: string;
};
export const EXAM_EU = euJson as unknown as Exam;
const D = EXAM_EU.eu as EuData;

export const EU: Item[] = mk(D.states);
export const KAND: Item[] = mk(D.cand);

export const KQ: Item[] = [...KAND.map((x) => ({ a: x.a, b: "Ja", t: "Hauptstadt: " + x.b })), ...mk(D.kqExtra)];

export const STATUS: Item[] = [
  ...EU.map((x) => ({ a: x.a, b: "EU-Mitglied", t: "" })),
  ...KAND.map((x) => ({ a: x.a, b: "Beitrittskandidat", t: "" })),
  ...mk(D.statusExtra),
];

export const PERS: Item[] = mk(D.persons);
export const GROUPS: string[][] = D.groups;
export const TRAPS: Record<string, string[]> = D.traps;

const ALL = [...EU, ...KAND];
export const capOf: Record<string, string> = Object.fromEntries(ALL.map((x) => [x.a, x.b]));
export const landOf: Record<string, string> = Object.fromEntries(ALL.map((x) => [x.b, x.a]));
export const ALT: Record<string, string[]> = D.alt;

export const TABLES: Table[] = D.tables;

export type KTable = Table & {
  groups: { label: string; from: number; to: number }[];
  mnemo: string;
  trap: string;
  note: string;
  // erlaubte andere Schreibweisen, Schlüssel = richtige Antwort
  alt: Record<string, string[]>;
};
const KT = D.kTable;
export const KTAB: KTable = {
  id: "tk",
  name: "Beitrittskandidaten",
  corner: "Land",
  rows: KT.rows.map((x) => x[0]),
  cols: ["Kürzel", "Hauptstadt"],
  items: KT.rows.flatMap(([, k, h], r): TItem[] => [
    [k, r, 0, []],
    [h, r, 1, []],
  ]),
  groups: KT.groups,
  mnemo: KT.mnemo,
  trap: KT.trap,
  note: KT.note,
  alt: KT.alt,
};

// Wie in der Vorlage: "Begriffe" kommen aus Tabelle II
export const INST: Item[] = TABLES[1].items.map((x) => ({ a: x[0], b: TABLES[1].cols[x[2]], t: "" }));

export type QuizDef = {
  id: string;
  name: string;
  set: Item[];
  lab: string[];
  flip?: boolean;
  cap?: boolean;
  pick?: boolean;
  noType?: boolean;
  faceQuiz?: boolean;
};

const SETS: Record<string, Item[]> = { states: EU, kq: KQ, cand: KAND, status: STATUS, persons: PERS, inst: INST };
export const QUIZZES: Record<string, QuizDef> = Object.fromEntries(
  Object.entries(D.quizzes).map(([k, v]) => [k, { ...v, set: SETS[v.set] }]),
);

export const CODE: Record<string, string> = D.codes;

export const PATH: Blatt[] = EXAM_EU.path;

export type FlatStep = Step & { blatt: Blatt };
export const flatSteps = (path: Blatt[]): FlatStep[] => path.flatMap((b) => b.steps.map((s) => ({ ...s, blatt: b })));
export const STEPS: FlatStep[] = flatSteps(PATH);

// Schreibaufgabe Demokratiedefizit
export const WCHK: [string, RegExp][] = D.write.checks.map((c) => [c.label, new RegExp(c.re, c.flags)]);
export const TASK_WRITE = D.write.task;
// Musterlösung: Absätze, "**…**" am Anfang wird fett
export const MODEL: string[] = D.write.model;

// Komplette Aufgabe Landkarte
export type MapRow = { a: string; s: "EU" | "K" | "N"; c?: string; note?: string };
export const MAPC: MapRow[] = [
  ...EU.map((x): MapRow => ({ a: x.a, s: "EU", c: x.b })),
  ...KAND.map((x): MapRow => ({ a: x.a, s: "K", c: x.b })),
  ...D.mapExtra,
].sort((a, b) => a.a.localeCompare(b.a, "de"));

export const NOT_EU_TEXT = D.notEu;
