// Datenmodell: eine Prüfung = eine JSON-Datei. Der gleiche Code rendert jede Prüfung.

export type TView = "look" | "learn" | "exam" | "write";

export type Route =
  | { kind: "path" }
  | { kind: "quiz"; id: string; flip?: boolean; typing?: boolean }
  // focus: "c0" = nur Spalte 0, "r2" = nur Zeile 2, leer = ganze Tabelle
  | { kind: "table"; tid: string; view: TView; focus?: string }
  | { kind: "faces" }
  | { kind: "write" }
  | { kind: "map" }
  | { kind: "list" }
  // Lernzettel eines Themas (im Lernpfad: ansehen und weiter)
  | { kind: "sheet"; topic: string }
  // Karten-Übung (Formen tippen, Lücken, Auswahl, Hören). exam = Komplette Aufgabe ohne Hilfe
  | { kind: "drill"; mode: string; exam?: boolean; rev?: boolean; typing?: boolean };

export type Step = { id: string; n: string; d: string; exam?: boolean; link?: string; route?: Route };
export type Blatt = { id: string; title: string; date?: string; goal: string; steps: Step[] };

// Lernzettel-Baustein: Tabelle, Liste oder Merksatz
export type Sheet = { h?: string; head?: string[]; rows?: string[][]; list?: string[]; text?: string; note?: string };
export type Topic = { id: string; title: string; sheet: Sheet[] };

export type PracticeItem = { v: string; label: string; d?: string; route: Route };
export type Practice = { label: string; items: PracticeItem[] };

// [Text, Zeile, Spalte, Keyword-Regeln]
export type TItem = [string, number, number, string[]];
export type Table = {
  id: string;
  name: string;
  corner: string;
  rows: string[];
  cols: string[];
  items: TItem[];
  // Modi, die es für diese Tabelle gibt (Standard: alle vier)
  views?: TView[];
  hint?: string;
};

// Eine Karte. Erst wählen (choose), dann tippen (type), oder nur eins davon.
export type Card = {
  id: string;
  q: string;
  sub?: string;
  // Vorlesen (Hörverstehen)
  say?: string;
  choose?: { options: string[]; ans: string; label?: string };
  type?: { label?: string; ans: string; alt?: string[] }[];
  why?: string;
  // Schwächen: Karten mit Tag kommen öfter dran
  tags?: string[];
  // keine Tippfehler-Toleranz (z. B. sois/soit)
  exact?: boolean;
  // Hören: ganzer Satz, Toleranz pro Satz statt pro Wort
  dict?: boolean;
  // weitere Antwort-Optionen, aus denen Ablenker gezogen werden
  pool?: string[];
  // deutsche Übersetzung der Frage; deAfter: erst nach der Antwort (sonst verrät sie die Lösung)
  de?: string;
  deAfter?: boolean;
};

export type Vocab = { fr: string; de: string; tags?: string[] };

export type DrillDef = {
  title: string;
  intro: string;
  cards?: Card[];
  // Vokabeln: Karten entstehen aus der Liste, Richtung und Antwortart wählbar
  vocab?: Vocab[];
  // Auswahl-Optionen werden aus allen Antworten gezogen, wenn eine Karte keine eigenen hat
  pool?: boolean;
  listen?: boolean;
  // Bestanden ab diesem Anteil (Komplette Aufgabe)
  pass?: number;
};

export type WriteDef = {
  task: string;
  hint?: string;
  checks: { label: string; re: string; flags?: string; min?: number; bad?: boolean; tip?: string }[];
  // Vokabel-Check: Wörter aus der Liste, die im Text vorkommen
  vocabCheck?: { label: string; words: string[]; min: number };
  model: string[];
  modelTitle?: string;
  lang?: string;
};

export type Exam = {
  id: string;
  // Präfix für alle localStorage-Schlüssel dieser Prüfung
  store: string;
  subject: string;
  topic: string;
  date: string;
  accent: string;
  path: Blatt[];
  topics?: Topic[];
  practice?: Practice[];
  weak?: string[];
  // Was drankommt (Lernpfad oben)
  overview?: string[];
  modes?: Record<string, DrillDef>;
  tables?: Table[];
  write?: WriteDef;
  // vom Nutzer angelegt, Inhalte fehlen noch
  custom?: boolean;
  eu?: unknown;
  // Übersetzungen französischer Begriffe (Antwort-Optionen, Tabellen-Begriffe)
  gloss?: Record<string, string>;
};
