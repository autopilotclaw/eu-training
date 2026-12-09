import { sk } from "../exams";
import { useState } from "react";
import { PERS, type QuizDef } from "../data";
import { save, useStored } from "../lib/util";
import { Glass } from "../components/Glass";
import { Person } from "../components/Icons";
import { Quiz } from "./Quiz";
import type { StepCtx } from "../App";

// Bild auf max. 360 px (kurze Seite) verkleinern, als JPEG. Bleibt nur im eigenen Browser.
function shrink(file: File): Promise<string> {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onerror = () => {
      URL.revokeObjectURL(url);
      no(new Error("Bild nicht lesbar"));
    };
    im.onload = () => {
      const m = 360;
      const sc = Math.min(1, m / Math.min(im.width, im.height));
      const c = document.createElement("canvas");
      c.width = Math.round(im.width * sc);
      c.height = Math.round(im.height * sc);
      c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.82));
    };
    im.src = url;
  });
}

export function Faces({ step }: { step: StepCtx }) {
  const [faces, setFaces] = useStored<Record<string, string>>(sk("faces"), {});
  const [quiz, setQuiz] = useState(false);
  const [err, setErr] = useState("");
  const have = PERS.filter((p) => faces[p.a]).length;

  if (quiz) {
    const def: QuizDef = {
      id: "fq",
      name: "Gesichter",
      set: PERS.filter((p) => faces[p.a]).map((p) => ({ a: "", b: p.a, img: faces[p.a], t: p.b + " · " + p.t })),
      lab: ["Wer ist das?"],
      noType: true,
      faceQuiz: true,
    };
    return (
      <>
        <div className="qrow">
          <button type="button" className="link" onClick={() => setQuiz(false)}>
            Fotos verwalten
          </button>
        </div>
        <Quiz def={def} flip={false} typing={false} step={step} />
      </>
    );
  }

  return (
    <div className="faces">
      <p className="muted lead">
        Speichere dir zu jeder Person ein Foto, zum Beispiel aus der Google-Bildersuche oder ein Handyfoto vom Buch, und füge es hier hinzu. Danach
        zeigt dir das Training nur das Foto und du wählst den Namen.
      </p>
      <Glass className="list flist">
        {PERS.map((p) => (
          <div className="frow" key={p.a}>
            {faces[p.a] ? (
              <img src={faces[p.a]} alt="" />
            ) : (
              <span className="ph">
                <Person size={22} />
              </span>
            )}
            <div className="t">
              {p.a}
              <small>{p.b}</small>
            </div>
            {faces[p.a] && (
              <button
                type="button"
                className="link rmface"
                onClick={() => {
                  const next = { ...faces };
                  delete next[p.a];
                  setFaces(next);
                }}
              >
                Entfernen
              </button>
            )}
            <label>
              {faces[p.a] ? "Ändern" : "Foto hinzufügen"}
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  try {
                    const data = await shrink(f);
                    const next = { ...faces, [p.a]: data };
                    if (!save(sk("faces"), next)) throw new Error("Speicher voll");
                    setFaces(next);
                    setErr("");
                  } catch {
                    setErr("Das Foto konnte nicht gespeichert werden. Versuch ein anderes Bild.");
                  }
                }}
              />
            </label>
          </div>
        ))}
      </Glass>
      {err && <p className="err">{err}</p>}
      <div className="btns">
        <button type="button" className="pill" disabled={have < 2} onClick={() => setQuiz(true)}>
          Training starten
        </button>
      </div>
      <p className="mini">{have} von 5 Fotos. Ab 2 Fotos kannst du starten. Die Fotos bleiben nur in diesem Browser.</p>
    </div>
  );
}
