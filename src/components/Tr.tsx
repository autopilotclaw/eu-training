import { nb } from "../lib/util";

const pair = (s: string) => {
  const i = s.indexOf(" || ");
  if (i < 0) return <>{nb(s)}</>;
  return (
    <>
      <span lang="fr">{nb(s.slice(0, i))}</span>
      <small className="de">{s.slice(i + 4)}</small>
    </>
  );
};

/** "français || deutsch": Französisch normal, darunter klein die Übersetzung. Mehrere Paare mit " ¦ " getrennt. */
export function Tr({ s }: { s: string }) {
  if (!s.includes(" ¦ ")) return pair(s);
  return (
    <>
      {s.split(" ¦ ").map((p, i) => (
        <span key={i} className="trp">
          {pair(p)}
        </span>
      ))}
    </>
  );
}
