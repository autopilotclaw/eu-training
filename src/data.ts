// Alle Inhalte 1:1 aus EU-Training-Vorlage.html. Keine Fakten oder Stichworte ändern.

export type Item = { a: string; b: string; t: string; img?: string };

const mk = (rows: (string | undefined)[][]): Item[] =>
  rows.map(([a, b, t]) => ({ a: a!, b: b!, t: t || "" }));

export const EU: Item[] = mk([
  ["Belgien", "Brüssel"],
  ["Bulgarien", "Sofia", "Stell dir eine Bulgarin namens Sofia vor"],
  ["Dänemark", "Kopenhagen", "Kopf auf den Hagen"],
  ["Deutschland", "Berlin"],
  ["Estland", "Tallinn", "Baltikum von oben: Im TAL wohnt ein RIese in einer VILla"],
  ["Finnland", "Helsinki", "Im finnischen Sommer bleibt's nachts HELL"],
  ["Frankreich", "Paris"],
  ["Griechenland", "Athen"],
  ["Irland", "Dublin"],
  ["Italien", "Rom"],
  ["Kroatien", "Zagreb", "Kroatien hat eine ZACKen-Küste"],
  ["Lettland", "Riga", "Baltikum Mitte: der RIese"],
  ["Litauen", "Vilnius", "Baltikum unten: die VILla"],
  ["Luxemburg", "Luxemburg", "Einfach doppelt"],
  ["Malta", "Valletta", "MalTA / VallETTA reimt sich"],
  ["Niederlande", "Amsterdam", "Falle: nicht Den Haag!"],
  ["Österreich", "Wien"],
  ["Polen", "Warschau"],
  ["Portugal", "Lissabon"],
  ["Rumänien", "Bukarest", "Nach zu viel RUM brauchst du REST"],
  ["Schweden", "Stockholm"],
  ["Slowakei", "Bratislava", "Slowa-K-ei = hart wie BRAT, liegt neben Wien"],
  ["Slowenien", "Ljubljana", "Slowe-N-ien = weich wie LjubljaNa"],
  ["Spanien", "Madrid"],
  ["Tschechien", "Prag"],
  ["Ungarn", "Budapest", "Waren mal 2 Städte: Buda + Pest"],
  ["Zypern", "Nikosia", "Auf Zypern chillt NIKOS am Strand"],
]);

export const KAND: Item[] = mk([
  ["Albanien", "Tirana"],
  ["Bosnien und Herzegowina", "Sarajevo"],
  ["Georgien", "Tiflis"],
  ["Moldau", "Chișinău"],
  ["Montenegro", "Podgorica", "Vorreiter, will 2028 beitreten"],
  ["Nordmazedonien", "Skopje"],
  ["Serbien", "Belgrad"],
  ["Türkei", "Ankara", "Nicht Istanbul!"],
  ["Ukraine", "Kiew"],
]);

export const KQ: Item[] = [
  ...KAND.map((x) => ({ a: x.a, b: "Ja", t: "Hauptstadt: " + x.b })),
  ...mk([
    ["Kosovo", "Nein", "Nur potenzieller Kandidat, kein offizieller"],
    ["Schweiz", "Nein", "Will nicht in die EU"],
    ["Norwegen", "Nein"],
    ["Island", "Nein", "Aug 2026: Nein im Referendum"],
    ["Großbritannien", "Nein", "2020 ausgetreten"],
    ["Belarus", "Nein"],
    ["Russland", "Nein"],
    ["Armenien", "Nein"],
    ["Aserbaidschan", "Nein"],
    ["Liechtenstein", "Nein"],
    ["Kroatien", "Nein", "Schon EU-Mitglied seit 2013"],
    ["Rumänien", "Nein", "Schon EU-Mitglied seit 2007"],
    ["Bulgarien", "Nein", "Schon EU-Mitglied seit 2007"],
    ["Slowenien", "Nein", "Schon EU-Mitglied seit 2004"],
    ["Griechenland", "Nein", "Schon EU-Mitglied seit 1981"],
    ["Ungarn", "Nein", "Schon EU-Mitglied seit 2004"],
    ["Polen", "Nein", "Schon EU-Mitglied seit 2004"],
    ["Zypern", "Nein", "Schon EU-Mitglied seit 2004"],
  ]),
];

export const STATUS: Item[] = [
  ...EU.map((x) => ({ a: x.a, b: "EU-Mitglied", t: "" })),
  ...KAND.map((x) => ({ a: x.a, b: "Beitrittskandidat", t: "" })),
  ...mk([
    ["Kosovo", "Potenzieller Kandidat", "Hat Antrag gestellt, aber noch keinen Kandidatenstatus"],
    ["Schweiz", "Weder noch"],
    ["Norwegen", "Weder noch"],
    ["Island", "Weder noch", "Aug 2026: Nein zu neuen Beitrittsgesprächen"],
    ["Großbritannien", "Weder noch", "2020 ausgetreten (Brexit)"],
    ["Armenien", "Weder noch"],
    ["Belarus", "Weder noch"],
  ]),
];

export const PERS: Item[] = mk([
  ["António Costa", "Europäischer Rat", "Portugal · S&D · Costa = Küste = Portugal"],
  ["Kaja Kallas", "Rat der EU", "Estland · Renew/ALDE · doppel-K"],
  ["Ursula von der Leyen", "EU-Kommission", "Deutschland · CDU/EVP · Motor der EU"],
  ["Roberta Metsola", "Europäisches Parlament", "Malta · EVP · M-etsola = M-alta"],
  ["Koen Lenaerts", "Europäischer Gerichtshof", "Belgien · Richter"],
]);

export const GROUPS: string[][] = [
  ["Slowakei", "Slowenien", "Kroatien", "Tschechien", "Ungarn", "Bulgarien", "Rumänien", "Serbien", "Bosnien und Herzegowina", "Montenegro", "Nordmazedonien", "Albanien", "Österreich"],
  ["Estland", "Lettland", "Litauen", "Finnland", "Polen", "Schweden", "Dänemark"],
  ["Malta", "Zypern", "Griechenland", "Italien", "Portugal", "Spanien", "Türkei"],
  ["Belgien", "Niederlande", "Luxemburg", "Deutschland", "Österreich", "Frankreich", "Irland"],
  ["Ukraine", "Moldau", "Georgien", "Türkei", "Rumänien", "Bulgarien", "Polen"],
];

export const TRAPS: Record<string, string[]> = {
  Niederlande: ["Den Haag", "Rotterdam"],
  Türkei: ["Istanbul"],
  Polen: ["Krakau"],
  Deutschland: ["Bonn"],
  Schweiz: ["Zürich"],
  Italien: ["Mailand"],
  Spanien: ["Barcelona"],
  Slowenien: ["Bratislava"],
  Slowakei: ["Ljubljana"],
  Malta: ["Valencia"],
  Zypern: ["Limassol"],
  Bulgarien: ["Sarajevo"],
  Georgien: ["Jerewan"],
  Ukraine: ["Minsk", "Charkiw"],
};

const ALL = [...EU, ...KAND];
export const capOf: Record<string, string> = Object.fromEntries(ALL.map((x) => [x.a, x.b]));
export const landOf: Record<string, string> = Object.fromEntries(ALL.map((x) => [x.b, x.a]));

export const ALT: Record<string, string[]> = {
  Kiew: ["kyjiw", "kyiv"],
  Tiflis: ["tbilisi"],
  "Chișinău": ["chisinau", "kischinau"],
  Moldau: ["republik moldau", "moldawien", "moldova"],
  Tschechien: ["tschechische republik"],
  "Bosnien und Herzegowina": ["bosnien", "bosnien-herzegowina"],
  Nikosia: ["nicosia"],
  Warschau: ["warszawa"],
  Lissabon: ["lisboa"],
  Kopenhagen: ["kobenhavn"],
  Bukarest: ["bucuresti"],
  "Ursula von der Leyen": ["von der leyen"],
  "Roberta Metsola": ["mets"],
  "António Costa": ["costa", "antonio costa"],
  "Kaja Kallas": ["kala|kalla"],
  "Koen Lenaerts": ["lena|lener"],
  "Europäischer Gerichtshof": ["eugh"],
  "Europäisches Parlament": ["ep", "eu-parlament", "parlament"],
  "EU-Kommission": ["kommission"],
  "Rat der EU": ["ministerrat"],
};

// [Text, Zeile, Spalte, Keyword-Regeln (alle müssen passen)]
export type TItem = [string, number, number, string[]];
export type Table = { id: string; name: string; corner: string; rows: string[]; cols: string[]; items: TItem[] };

export const TABLES: Table[] = [
  {
    id: "t1", name: "I. Vergleich", corner: "Gewalt", rows: ["Legislative", "Exekutive", "Judikative"], cols: ["BRD", "EU"],
    items: [
      ["Bundestag + Bundesrat", 0, 0, ["bundestag", "bundesrat"]],
      ["EU-Parlament + Ministerrat", 0, 1, ["\\bep\\b|parlament", "ministerrat|rat der eu"]],
      ["Bundesregierung + Bundespräsident", 1, 0, ["regierung", "prasident"]],
      ["EU-Kommission + Europ. Rat", 1, 1, ["kommis", "europ\\w*\\.?\\s*rat|\\ber\\b"]],
      ["Bundesverfassungsgericht (BVerfG)", 2, 0, ["bverfg|verfassung"]],
      ["Europ. Gerichtshof (EuGH)", 2, 1, ["eugh|gericht"]],
    ],
  },
  {
    id: "t2", name: "II. Institutionen", corner: "", rows: ["Zusammensetzung", "Aufgaben", "Bedeutung", "Vorsitz"],
    cols: ["Europäischer Rat", "Rat der EU", "Kommission", "Parlament (EP)", "EuGH"],
    items: [
      ["Staats- und Regierungschefs der MS", 0, 0, ["chef"]],
      ["je nach Thema 1 Fachminister pro MS", 0, 1, ["minister"]],
      ["1 Kommissar pro MS (eigener Fachbereich)", 0, 2, ["kommis"]],
      ["720 Abgeordnete, direkt gewählt", 0, 3, ["abgeordnet|gewahlt|720"]],
      ["Sitze nach Einwohnern (degressive Proportionalität)", 0, 3, ["einwohner|degressiv|proportional"]],
      ["1 Richter pro MS", 0, 4, ["richter"]],
      ["legt Ziele und Leitlinien fest", 1, 0, ["ziel|leitlinie|richtung"]],
      ["nicht an Gesetzgebung beteiligt", 1, 0, ["kein\\w*\\s*gesetz|nicht.*gesetz"]],
      ["vertritt nationale Interessen", 1, 1, ["national|interess"]],
      ["Gesetzgebung mit dem EP", 1, 1, ["gesetz"]],
      ["Initiativrecht (schlägt Gesetze vor)", 1, 2, ["initiativ|vorschl|schlagt"]],
      ["setzt Gesetze um + kontrolliert sie", 1, 2, ["umsetz|setzt.*um|kontroll"]],
      ["Gesetzgebung mit dem Ministerrat", 1, 3, ["gesetz"]],
      ["Wahl der Kommissionspräsidentin", 1, 3, ["wahl"]],
      ["Kontrolle der Kommission", 1, 3, ["kontroll"]],
      ["überwacht Einhaltung der EU-Gesetze", 1, 4, ["uberwach|einhalt|recht"]],
      ["prüft Rechtmäßigkeit bei Klagen", 1, 4, ["klage|pruf|rechtmass"]],
      ["Richtliniengeber", 2, 0, ["richtlin"]],
      ["Staatenkammer", 2, 1, ["staaten"]],
      ["Motor der EU", 2, 2, ["motor"]],
      ["Bürgerkammer", 2, 3, ["burger"]],
      ["Hüter der Verträge", 2, 4, ["huter|vertrag"]],
      ["António Costa", 3, 0, ["cost"]],
      ["Kaja Kallas", 3, 1, ["kala|kalla"]],
      ["Ursula von der Leyen", 3, 2, ["leye|leyn|lein"]],
      ["Roberta Metsola", 3, 3, ["mets"]],
      ["Koen Lenaerts", 3, 4, ["lena|lener"]],
    ],
  },
  {
    id: "t3", name: "Defizit?", corner: "Beispiel EP", rows: ["Regierungsbildung", "Gesetzgebung"], cols: ["Pro: Defizit", "Contra: kein Defizit"],
    items: [
      ["kaum Einfluss auf Regierungsbildung (Hinterzimmerpolitik)", 0, 0, ["einfluss|hinterzimmer|regierung"]],
      ["muss mit absoluter Mehrheit zustimmen (kann ablehnen)", 0, 1, ["mehrheit|zustimm|ablehn|veto"]],
      ["kein Initiativrecht (Initiativmonopol der Kommission)", 1, 0, ["initiativ|monopol|vorschl"]],
      ["Gesetzgebung mit Ministerrat (Mitsprache bei allen Gesetzen)", 1, 1, ["ministerrat|mitsprach|gesetz"]],
    ],
  },
];

// Wie in der Vorlage: "Begriffe" kommen aus Tabelle II
// Tabelle Beitrittskandidaten (Länder-Tab und Blatt 4), Daten 1:1 wie vorgegeben
const KT: [string, string, string][] = [
  ["Serbien", "SRB", "Belgrad"],
  ["Bosnien und Herzegowina", "BIH", "Sarajevo"],
  ["Montenegro", "MNE", "Podgorica"],
  ["Nordmazedonien", "NMK", "Skopje"],
  ["Albanien", "AL", "Tirana"],
  ["Ukraine", "UA", "Kiew"],
  ["Moldau", "MD", "Chișinău"],
  ["Georgien", "GE", "Tiflis"],
  ["Türkei", "TR", "Ankara"],
];
export type KTable = Table & {
  groups: { label: string; from: number; to: number }[];
  mnemo: string;
  trap: string;
  note: string;
  // erlaubte andere Schreibweisen, Schlüssel = richtige Antwort
  alt: Record<string, string[]>;
};
export const KTAB: KTable = {
  id: "tk",
  name: "Beitrittskandidaten",
  corner: "Land",
  rows: KT.map((x) => x[0]),
  cols: ["Kürzel", "Hauptstadt"],
  items: KT.flatMap(([, k, h], r): TItem[] => [
    [k, r, 0, []],
    [h, r, 1, []],
  ]),
  groups: [
    { label: "Westbalkan", from: 0, to: 5 },
    { label: "Osten", from: 5, to: 9 },
  ],
  mnemo: "Serbische Bären mögen nur Apfel (S, B, M, N, A)",
  trap: "Türkei = Ankara, nicht Istanbul",
  note: "Kosovo (RKS): nur potenzieller Kandidat, kein offizieller",
  alt: {
    Kiew: ["Kyjiw", "Kyiv"],
    Tiflis: ["Tbilisi"],
    "Bosnien und Herzegowina": ["Bosnien"],
    Moldau: ["Republik Moldau", "Moldawien"],
  },
};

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

export const QUIZZES: Record<string, QuizDef> = {
  hs: { id: "hs", name: "EU-Städte", set: EU, lab: ["Hauptstadt von …", "Hauptstadt von welchem Land?"], flip: true, cap: true },
  kq: { id: "kq", name: "Kandidat?", set: KQ, lab: ["Ist das ein Beitrittskandidat?"], noType: true, pick: true },
  ka: { id: "ka", name: "Kand.-Städte", set: KAND, lab: ["Hauptstadt von …", "Hauptstadt von welchem Land?"], flip: true, cap: true },
  st: { id: "st", name: "Mitglied?", set: STATUS, lab: ["Status von …"], noType: true },
  pe: { id: "pe", name: "Personen", set: PERS, lab: ["Wo ist Vorsitz/Chef?", "Wer leitet …?"], flip: true },
  in: { id: "in", name: "Begriffe", set: INST, lab: ["Welche Institution / wer?"], noType: true },
};

export const CODE: Record<string, string> = {
  Belgien: "B", Bulgarien: "BG", Dänemark: "DK", Deutschland: "D", Estland: "EST", Finnland: "FIN", Frankreich: "F", Griechenland: "GR",
  Irland: "IRL", Italien: "I", Kroatien: "HR", Lettland: "LV", Litauen: "LT", Luxemburg: "L", Malta: "M", Niederlande: "NL",
  Österreich: "A", Polen: "PL", Portugal: "P", Rumänien: "RO", Schweden: "S", Slowakei: "SK", Slowenien: "SLO", Spanien: "E",
  Tschechien: "CZ", Ungarn: "H", Zypern: "CY", Albanien: "AL", "Bosnien und Herzegowina": "BIH", Georgien: "GE", Moldau: "MD",
  Montenegro: "MNE", Nordmazedonien: "NMK", Serbien: "SRB", Türkei: "TR", Ukraine: "UA",
};

export type Route =
  | { kind: "path" }
  | { kind: "quiz"; id: string; flip?: boolean; typing?: boolean }
  // focus: "c0" = nur Spalte 0, "r2" = nur Zeile 2, leer = ganze Tabelle
  | { kind: "table"; tid: string; view: TView; focus?: string }
  | { kind: "faces" }
  | { kind: "write" }
  | { kind: "map" }
  | { kind: "list" };

export type TView = "look" | "learn" | "exam" | "write";

export type Step = { id: string; n: string; d: string; exam?: boolean; link?: string; route?: Route };
export type Blatt = { id: string; title: string; date: string; goal: string; steps: Step[] };

const T = (tid: string, view: TView, focus?: string): Route => ({ kind: "table", tid, view, ...(focus ? { focus } : {}) });
const Q = (id: string, o: { flip?: boolean; typing?: boolean } = {}): Route => ({ kind: "quiz", id, ...o });

export const PATH: Blatt[] = [
  {
    id: "b1", title: "Blatt 1: Gewaltenteilung", date: "24.11.", goal: "BRD und EU nach Legislative, Exekutive und Judikative vergleichen.",
    steps: [
      { id: "b1a", n: "Tabelle ansehen", d: "Einmal in Ruhe durchlesen", route: T("t1", "look") },
      { id: "b1b", n: "Tabelle üben", d: "Mit Hilfe: falsch wird sofort angezeigt", route: T("t1", "learn") },
      { id: "b1w", n: "Tabelle schreiben", d: "Stichworte selbst in die Felder tippen", route: T("t1", "write") },
      { id: "b1c", n: "Komplette Aufgabe", d: "Ganze Tabelle ohne Hilfe ausfüllen", exam: true, route: T("t1", "exam") },
    ],
  },
  {
    id: "b2", title: "Blatt 2: EU-Institutionen", date: "27.11.", goal: "Die 5 Organe: Zusammensetzung, Aufgaben, Bedeutung, Vorsitz.",
    steps: [
      { id: "b2a", n: "Tabelle ansehen", d: "Spalte für Spalte durchgehen", route: T("t2", "look") },
      { id: "b2b", n: "Begriffe abfragen", d: "Welches Organ passt zu welchem Begriff?", route: Q("in") },
      { id: "b2c", n: "Vorsitzende abfragen", d: "Wer leitet was?", route: Q("pe") },
      { id: "b2d", n: "Namen schreiben", d: "Organ steht da, du tippst den Namen", route: Q("pe", { flip: true, typing: true }) },
      { id: "b2e", n: "Gesichter zuordnen", d: "Optional, mit deinen eigenen Fotos", route: { kind: "faces" } },
      { id: "b2s", n: "Spalte für Spalte", d: "Ein Organ nach dem anderen üben", route: T("t2", "learn", "c0") },
      { id: "b2f", n: "Tabelle üben", d: "Alle 27 Einträge mit Hilfe", route: T("t2", "learn") },
      { id: "b2w", n: "Tabelle schreiben", d: "Stichworte selbst in die Felder tippen", route: T("t2", "write") },
      { id: "b2z", n: "Zeile für Zeile", d: "Eine Kategorie für alle Organe schreiben", route: T("t2", "write", "r0") },
      { id: "b2g", n: "Komplette Aufgabe", d: "Ganze Tabelle ohne Hilfe ausfüllen", exam: true, route: T("t2", "exam") },
    ],
  },
  {
    id: "b3", title: "Blatt 3: Demokratiedefizit", date: "4.12.", goal: "Hat die EU ein Demokratiedefizit? Argumente beider Seiten am Beispiel EP.",
    steps: [
      { id: "b3a", n: "Argumente ansehen", d: "Befürworter und Kritiker nebeneinander", route: T("t3", "look") },
      { id: "b3b", n: "Argumente zuordnen", d: "Mit Hilfe", route: T("t3", "learn") },
      { id: "b3c", n: "Zuordnen ohne Hilfe", d: "Erst am Ende auswerten", route: T("t3", "exam") },
      { id: "b3d", n: "Komplette Aufgabe", d: "Erörterung selbst schreiben, dann mit Lösung vergleichen", exam: true, route: { kind: "write" } },
    ],
  },
  {
    id: "b4", title: "Blatt 4: Landkarte und Staaten", date: "Arbeitsblatt 02", goal: "27 EU-Staaten mit Kürzel und Hauptstadt, Beitrittskandidaten erkennen.",
    steps: [
      { id: "b4a", n: "Lernliste ansehen", d: "Alle Länder, Kürzel, Hauptstädte, Eselsbrücken", route: { kind: "list" } },
      { id: "b4b", n: "EU, Kandidat oder nicht?", d: "Status jedes Landes", route: Q("st") },
      { id: "b4c", n: "EU-Hauptstädte auswählen", d: "27 Fragen, schwere Ablenker", route: Q("hs") },
      { id: "b4k", n: "Kandidaten erkennen", d: "Kandidat: ja oder nein?", route: Q("kq") },
      { id: "b4d", n: "Kandidaten-Hauptstädte", d: "9 Fragen", route: Q("ka") },
      { id: "b4e", n: "EU-Hauptstädte schreiben", d: "Ohne Auswahl, selbst tippen", route: Q("hs", { typing: true }) },
      { id: "b4f", n: "Karte puzzeln", d: "bpb-Europapuzzle, öffnet sich extern", link: "https://www.bpb.de/fsd/europapuzzle" },
      { id: "b4t", n: "Kandidaten-Tabelle", d: "Kürzel und Hauptstädte zuordnen, mit Hilfe", route: T("tk", "learn") },
      { id: "b4g", n: "Komplette Aufgabe", d: "Arbeitsblatt: Status und Hauptstadt für alle Länder", exam: true, route: { kind: "map" } },
    ],
  },
];

export type FlatStep = Step & { blatt: Blatt };
export const STEPS: FlatStep[] = PATH.flatMap((b) => b.steps.map((s) => ({ ...s, blatt: b })));

// Schreibaufgabe Demokratiedefizit
export const WCHK: [string, RegExp][] = [
  ["Befürworter: kaum Einfluss auf die Regierungsbildung (Europ. Rat schlägt vor, Hinterzimmerpolitik)", /regierungsbild|hinterzimmer|vorschlag|schl(ä|a)gt.*vor/i],
  ["Befürworter: kein Initiativrecht, Initiativmonopol der Kommission", /initiativ/i],
  ["Kritiker: EP muss dem Vorschlag mit absoluter Mehrheit zustimmen oder kann ablehnen", /absolut|mehrheit|ablehn|zustimm/i],
  ["Kritiker: Gesetzgebung mit dem Ministerrat geteilt, Mitspracherecht bei allen Gesetzen", /ministerrat|rat der eu|mitsprache|gesetzgeb/i],
  ["Eigenes Fazit mit Begründung", /fazit|insgesamt|meiner meinung|ich finde|abschlie|zusammenfassend|deshalb|daher/i],
];

export const TASK_WRITE =
  "Erörtere am Beispiel des Europäischen Parlaments, ob die EU ein Demokratiedefizit hat. Nenne je zwei Argumente der Befürworter und der Kritiker und schließe mit einem eigenen Fazit.";

// Musterlösung: Absätze, "**…**" am Anfang wird fett
export const MODEL: string[] = [
  "Ob die EU ein Demokratiedefizit hat, ist umstritten. Das zeigt sich besonders am Europäischen Parlament, der einzigen direkt gewählten EU-Institution.",
  "**Befürworter** eines Defizits sagen, das EP habe kaum Einfluss auf die Regierungsbildung: Den Kommissionspräsidenten schlägt der Europäische Rat vor, oft nach Absprachen hinter verschlossenen Türen. Außerdem hat das EP kein Initiativrecht, denn nur die Kommission darf Gesetze vorschlagen (Initiativmonopol).",
  "**Kritiker** halten dagegen: Der Vorschlag des Europäischen Rates braucht die absolute Mehrheit im EP, das Parlament kann ihn also ablehnen. Außerdem teilt sich das EP die Gesetzgebung mit dem Ministerrat und hat bei allen Gesetzen ein Mitspracherecht. Ohne das EP kommt kein Gesetz zustande.",
  "**Fazit:** Das EP ist schwächer als ein nationales Parlament wie der Bundestag, weil es keine Gesetze vorschlagen darf. Es hat aber echte Vetomacht und wurde über die Jahre immer stärker. Ein Defizit besteht deshalb nur teilweise.",
];

// Komplette Aufgabe Landkarte
export type MapRow = { a: string; s: "EU" | "K" | "N"; c?: string; note?: string };
export const MAPC: MapRow[] = ([
  ...EU.map((x): MapRow => ({ a: x.a, s: "EU", c: x.b })),
  ...KAND.map((x): MapRow => ({ a: x.a, s: "K", c: x.b })),
  { a: "Kosovo", s: "N", note: "nur potenzieller Kandidat" },
  { a: "Schweiz", s: "N" },
  { a: "Norwegen", s: "N" },
  { a: "Island", s: "N" },
  { a: "Großbritannien", s: "N", note: "seit 2020 raus" },
  { a: "Belarus", s: "N" },
  { a: "Russland", s: "N" },
  { a: "Armenien", s: "N" },
  { a: "Liechtenstein", s: "N" },
] as MapRow[]).sort((a, b) => a.a.localeCompare(b.a, "de"));

export const NOT_EU_TEXT =
  "Kosovo (nur potenzieller Kandidat), Schweiz, Norwegen, Island, Großbritannien (seit 2020 raus), Belarus, Russland, Armenien, Liechtenstein, Monaco, San Marino, Vatikan, Andorra.";

export const NAV = [
  { n: "Lernpfad", ids: ["lp"] },
  { n: "Länder", ids: ["hs", "kq", "ka", "st"] },
  { n: "EU-Organe", ids: ["pe", "in", "tb", "fa"] },
] as const;
