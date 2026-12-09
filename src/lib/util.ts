import { useEffect, useState } from "react";

export const shuf = <T,>(a: readonly T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export const uniq = <T,>(a: T[]): T[] => [...new Set(a)];

// Wie in der Vorlage: Akzente weg, ß → ss, nur Buchstaben und Leerzeichen
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const lev = (a: string, b: string) => {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

// Keyword-Check für Tabellen-Schreiben
export const wNorm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss");
export const hit = (txt: string, keys: string[]) => keys.every((k) => new RegExp(k).test(wNorm(txt)));

// localStorage, robust gegen privaten Modus / volle Quote
export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
export function save(key: string, v: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export function useStored<T>(key: string, fallback: T) {
  const [v, setV] = useState<T>(() => load(key, fallback));
  useEffect(() => {
    save(key, v);
  }, [key, v]);
  return [v, setV] as const;
}

export const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Französische Typografie: geschütztes Leerzeichen vor ? ! ; : (kein Umbruch davor). */
export const nb = (s: string) =>
  s
    .replace(/ ([?!;:»])/g, "\u00a0$1")
    // qu'est-ce, -ent, -iez: geschützter Bindestrich, damit Formen nicht zerbrechen
    .replace(/(\p{L})-(\p{L})/gu, "$1\u2011$2")
    .replace(/(^|[\s(,])-(\p{L})/gu, "$1\u2011$2");
