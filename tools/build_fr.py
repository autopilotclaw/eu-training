# Baut src/exams/fr-u2.json aus den Inhalten von Franzoesisch_Unite2_Inhalte.md.
# Fakten 1:1 aus der .md. Zusätzliche Übungssätze nur nach demselben Muster (mit "muster": true markiert im Kommentar).
import json, re, os, unicodedata

OUT = os.path.join(os.path.dirname(__file__), "..", "src", "exams", "fr-u2.json")

WEAK = [
    "Du schreibst oft „ça m'est rend“ oder „ça m'est donne“. Richtig: ça me rend, ça me donne. „m'est“ gibt es nur bei ça m'est égal.",
    "Du verwechselst je veux que (volonté, Wille) und je voudrais que (vœu, Wunsch).",
    "c'est vous qui êtes (Indicatif), nicht soyez.",
    "Achte auf die Schreibweise: quelqu'un, que j'entende, être en retard.",
    "Fragen-Tabelle: Que ist nur die Kurzform von qu'est-ce que, nicht von qu'est-ce qui.",
]

# ---------- 1. Subjonctif wann ----------
TRIG = {
    "Wille": ["je veux que", "je voudrais que", "je préfère que", "j'aimerais que", "désirer que", "souhaiter que", "avoir envie que",
              "accepter que", "refuser que", "permettre que", "interdire que", "demander que", "proposer que"],
    "Notwendigkeit": ["il faut que", "il est nécessaire que", "il est temps que"],
    "Gefühl": ["je suis content(e) que", "je suis heureux(-se) que", "je suis triste que", "je suis déçu(e) que", "je suis surpris(e) que",
               "je suis inquiet(-iète) que", "j'ai peur que", "ça m'énerve que"],
    "Beurteilung": ["c'est bien que", "c'est normal que", "c'est important que", "c'est possible que", "c'est bête que", "c'est dommage que",
                    "c'est génial que", "je trouve bien que", "ça me plaît que", "c'est une chance que"],
    "Konjunktion": ["pour que", "bien que", "sans que", "avant que", "jusqu'à ce que"],
    "KEIN Subjonctif": ["je pense que", "je crois que", "je suis sûr(e) que", "je suis convaincu(e) que", "je trouve que (ohne Adjektiv)",
                        "j'espère que", "parce que", "il faut savoir que"],
}
TROWS = list(TRIG)
t_ausl = {
    "id": "ft1", "name": "Auslöser", "corner": "Gruppe", "rows": TROWS, "cols": ["Auslöser + que"],
    "items": [[x, r, 0, []] for r, g in enumerate(TROWS) for x in TRIG[g]],
    "views": ["look", "learn", "exam"],
}

# ---------- Deutsche Bedeutung der Verben (zum Mitlernen) ----------
# rater/poser sa candidature wie in der Liste des mots (Abschnitt 8), sonst Standardbedeutung.
DE = {
    "acheter": "kaufen", "aller": "gehen", "apporter": "mitbringen", "apprendre": "lernen", "attendre": "warten",
    "avoir": "haben", "boire": "trinken", "composer": "komponieren", "connaître": "kennen", "contrôler": "kontrollieren",
    "croire": "glauben", "dormir": "schlafen", "emmener": "mitnehmen", "empêcher": "hindern", "entendre": "hören",
    "essayer": "versuchen", "être": "sein", "faire": "machen, tun", "falloir": "nötig sein (il faut = man muss)",
    "finir": "beenden", "gagner": "verdienen, gewinnen", "lire": "lesen", "offrir": "schenken, anbieten",
    "oublier": "vergessen", "partir": "weggehen, abfahren", "pleuvoir": "regnen", "pouvoir": "können",
    "prendre": "nehmen", "profiter": "profitieren, nutzen", "respecter": "respektieren, einhalten", "réussir": "schaffen, Erfolg haben",
    "savoir": "wissen", "se plaindre": "sich beschweren", "trouver": "finden", "venir": "kommen", "vouloir": "wollen",
    "voyager": "reisen", "travailler": "arbeiten", "s'adapter": "sich anpassen", "poser": "stellen (poser sa candidature = sich bewerben)",
    "rater": "verpassen, durchfallen", "programmer": "programmieren", "sauver": "retten", "désirer": "wünschen",
}
def vde(v):
    return f"{v} = {DE[v]}"

# ---------- 2. Subjonctif Bildung ----------
P = ["je", "tu", "il", "nous", "vous", "ils"]
def que(p, form):
    if p == "je":
        return "que j'" if form[0] in "aeéèiouh" else "que je "
    if p in ("il", "ils"):
        return "qu'" + p + " "
    return "que " + p + " "

REG = {  # aus den Beispielen der .md, alle Personen nach der Regel (ils-Form, nous/vous wie Imparfait)
    "finir": ["finisse", "finisses", "finisse", "finissions", "finissiez", "finissent"],
    "venir": ["vienne", "viennes", "vienne", "venions", "veniez", "viennent"],
    "prendre": ["prenne", "prennes", "prenne", "prenions", "preniez", "prennent"],
    "attendre": ["attende", "attendes", "attende", "attendions", "attendiez", "attendent"],
    "dormir": ["dorme", "dormes", "dorme", "dormions", "dormiez", "dorment"],
    "croire": ["croie", "croies", "croie", "croyions", "croyiez", "croient"],
    "acheter": ["achète", "achètes", "achète", "achetions", "achetiez", "achètent"],
    "lire": ["lise", "lises", "lise", "lisions", "lisiez", "lisent"],
    "connaître": ["connaisse", "connaisses", "connaisse", "connaissions", "connaissiez", "connaissent"],
    "entendre": ["entende", "entendes", "entende", "entendions", "entendiez", "entendent"],
    "offrir": ["offre", "offres", "offre", "offrions", "offriez", "offrent"],
}
IRR = {
    "être": ["sois", "sois", "soit", "soyons", "soyez", "soient"],
    "avoir": ["aie", "aies", "ait", "ayons", "ayez", "aient"],
    "faire": ["fasse", "fasses", "fasse", "fassions", "fassiez", "fassent"],
    "aller": ["aille", "ailles", "aille", "allions", "alliez", "aillent"],
    "pouvoir": ["puisse", "puisses", "puisse", "puissions", "puissiez", "puissent"],
    "savoir": ["sache", "saches", "sache", "sachions", "sachiez", "sachent"],
    "vouloir": ["veuille", "veuilles", "veuille", "voulions", "vouliez", "veuillent"],
}
ILS = {"finir": "ils finissent", "venir": "ils viennent", "prendre": "ils prennent", "attendre": "ils attendent", "dormir": "ils dorment",
       "croire": "ils croient", "acheter": "ils achètent", "lire": "ils lisent", "connaître": "ils connaissent", "entendre": "ils entendent",
       "offrir": "ils offrent"}

def conj_cards(table, special):
    out = []
    for v, forms in table.items():
        for i, p in enumerate(P):
            f = forms[i]
            pre = que(p, f)
            c = {"id": f"subj-{v}-{p}", "q": pre + "___", "sub": f"Subjonctif · {vde(v)}", "type": [{"ans": f, "alt": [pre + f]}], "exact": True}
            if special:
                c["tags"] = ["special"]
                c["why"] = f"Sonderform: {v} → {pre}{f}"
            else:
                c["why"] = f"{ILS[v]} → {pre}{f}" + (" (nous/vous wie Imparfait)" if p in ("nous", "vous") else "")
            if v == "entendre" and p == "je":
                c["tags"] = ["spell"]
            out.append(c)
    return out

subj_reg = conj_cards(REG, False)
subj_irr = conj_cards(IRR, True) + [
    {"id": "subj-falloir", "q": "qu'il ___", "sub": "Subjonctif · falloir", "type": [{"ans": "faille", "alt": ["qu'il faille"]}], "exact": True, "tags": ["special"], "why": "falloir → qu'il faille"},
    {"id": "subj-pleuvoir", "q": "qu'il ___", "sub": "Subjonctif · pleuvoir", "type": [{"ans": "pleuve", "alt": ["qu'il pleuve"]}], "exact": True, "tags": ["special"], "why": "pleuvoir → qu'il pleuve"},
]

# ---------- Indicatif oder Subjonctif (Abschnitt 11 + Muster) ----------
S, I = "Subjonctif", "Indicatif"
GAPS = [
    # aus Abschnitt 11 (Lösungen aus dem Material)
    ("Je veux que tout le monde ___ au courant.", "être", S, "soit", "je veux que → Wille → Subjonctif"),
    ("Je suis sûr que vous ___ contents.", "être", I, "êtes", "je suis sûr que → kein Subjonctif"),
    ("Je suis content que vous ___ y aller.", "pouvoir", S, "puissiez", "je suis content que → Gefühl → Subjonctif"),
    ("Il faut que vous n'___ rien.", "oublier", S, "oubliiez", "il faut que → Notwendigkeit → Subjonctif (nous/vous wie Imparfait: oubliiez)"),
    ("Il est possible que vous ___ vos portables, mais il faut savoir que c'est vous qui êtes responsables.", "emmener", S, "emmeniez", "il est possible que → Beurteilung → Subjonctif"),
    ("Il est possible que vous emmeniez vos portables, mais il faut savoir que c'est vous qui ___ responsables.", "être", I, "êtes", "il faut savoir que → Indicatif. c'est vous qui êtes, nicht soyez", ["vous-qui"]),
    ("Il n'est pas nécessaire que tu ___ ton portable.", "contrôler", S, "contrôles", "il (n')est (pas) nécessaire que → Subjonctif"),
    ("Il est normal que vous ___ un cadeau, mais je crois que vous le savez déjà.", "apporter", S, "apportiez", "il est normal que → Beurteilung → Subjonctif"),
    ("Il est normal que vous apportiez un cadeau, mais je crois que vous le ___ déjà.", "savoir", I, "savez", "je crois que → kein Subjonctif"),
    ("Il sera important que vous n'___ pas vos correspondants de travailler parce qu'ils ne sont pas en vacances.", "empêcher", S, "empêchiez", "il sera important que → Beurteilung → Subjonctif"),
    ("Il sera important que vous n'empêchiez pas vos correspondants de travailler parce qu'ils ne ___ pas en vacances.", "être", I, "sont", "parce que → kein Subjonctif"),
    ("Vos familles attendent que vous ___ les règles.", "respecter", S, "respectiez", "attendre que → Subjonctif (Lösung aus dem Material)"),
    ("Je pense que j'___ tout dit.", "avoir", I, "ai", "je pense que → kein Subjonctif"),
    ("Il faut que vous ___ de parler français et je désire que vous fassiez des progrès.", "essayer", S, "essayiez", "il faut que → Notwendigkeit → Subjonctif"),
    ("Il faut que vous essayiez de parler français et je désire que vous ___ des progrès.", "faire", S, "fassiez", "désirer que → Wille → Subjonctif, Sonderform"),
    ("J'aimerais que vous ___ vos exercices.", "faire", S, "fassiez", "j'aimerais que → Wille → Subjonctif, Sonderform"),
    ("C'est triste que je ne ___ pas, mais il est important que vous profitiez de l'échange.", "venir", S, "vienne", "c'est triste que → Gefühl → Subjonctif"),
    ("C'est triste que je ne vienne pas, mais il est important que vous ___ de l'échange.", "profiter", S, "profitiez", "il est important que → Beurteilung → Subjonctif"),
    # Beispiele aus Abschnitt 1, 9 und 10
    ("Je veux que tu ___.", "venir", S, "viennes", "je veux que → Wille → Subjonctif", ["veux-voudrais"]),
    ("Il faut que je ___.", "partir", S, "parte", "il faut que → Notwendigkeit → Subjonctif"),
    ("J'ai peur qu'il ___ malade.", "être", S, "soit", "j'ai peur que → Gefühl → Subjonctif"),
    ("C'est normal que tu ___ là.", "être", S, "sois", "c'est normal que → Beurteilung → Subjonctif"),
    ("Je pars avant qu'il ___.", "venir", S, "vienne", "avant que → Konjunktion → Subjonctif"),
    ("Je voudrais que mon travail ___ intéressant.", "être", S, "soit", "je voudrais que → Wunsch → Subjonctif", ["veux-voudrais"]),
    ("Je suis content que mes parents me ___ confiance.", "faire", S, "fassent", "je suis content que → Gefühl → Subjonctif"),
    ("J'espère que je ___ un stage.", "trouver", I, "trouverai", "j'espère que → Indicatif, meist futur"),
    ("Il faut que je ___ du travail.", "trouver", S, "trouve", "il faut que → Notwendigkeit → Subjonctif"),
    ("Je ne veux pas que ce ___ pendant vos heures de travail.", "être", S, "soit", "je ne veux pas que → Wille → Subjonctif", ["veux-voudrais"]),
    ("Je voudrais que tu ___ un métier.", "apprendre", S, "apprennes", "je voudrais que → Wunsch → Subjonctif", ["veux-voudrais"]),
    # nach demselben Muster gebaut (nur Auslöser aus Abschnitt 1)
    ("Je pense qu'il ___ malade.", "être", I, "est", "je pense que → kein Subjonctif"),
    ("Je crois que tu ___ raison.", "avoir", I, "as", "je crois que → kein Subjonctif"),
    ("Je suis sûr que tu ___ le faire.", "pouvoir", I, "peux", "je suis sûr que → kein Subjonctif"),
    ("Je suis convaincu que c'___ une bonne idée.", "être", I, "est", "je suis convaincu que → kein Subjonctif"),
    ("Je trouve que tu ___ raison.", "avoir", I, "as", "je trouve que ohne Adjektiv → kein Subjonctif"),
    ("Je trouve bien que tu ___ un stage.", "faire", S, "fasses", "je trouve bien que → Beurteilung → Subjonctif"),
    ("Je reste à la maison parce que je ___ malade.", "être", I, "suis", "parce que → kein Subjonctif"),
    ("Il est temps que nous ___.", "partir", S, "partions", "il est temps que → Notwendigkeit → Subjonctif"),
    ("Bien que tu ___ le temps, tu restes à la maison.", "avoir", S, "aies", "bien que → Konjunktion → Subjonctif"),
    ("J'attends jusqu'à ce que tu ___ tes devoirs.", "finir", S, "finisses", "jusqu'à ce que → Konjunktion → Subjonctif"),
    ("Je parle fort pour que tu m'___.", "entendre", S, "entendes", "pour que → Konjunktion → Subjonctif", ["spell"]),
    ("Je parle fort pour que j'___ bien.", None, None, None, None),  # Platzhalter, wird unten entfernt
    ("C'est dommage que tu ne ___ pas nager.", "savoir", S, "saches", "c'est dommage que → Beurteilung → Subjonctif"),
    ("Il faut que j'___ chez le médecin.", "aller", S, "aille", "il faut que → Notwendigkeit → Subjonctif"),
    ("Je préfère que vous ___ ce texte.", "lire", S, "lisiez", "je préfère que → Wille → Subjonctif"),
    ("Il est nécessaire que tu ___ assez.", "dormir", S, "dormes", "il est nécessaire que → Notwendigkeit → Subjonctif"),
    ("C'est génial que vous ___ venir.", "pouvoir", S, "puissiez", "c'est génial que → Beurteilung → Subjonctif"),
    ("Je suis triste que tu ne ___ pas là.", "être", S, "sois", "je suis triste que → Gefühl → Subjonctif"),
    ("Il faut que j'___ ce que tu dis.", "entendre", S, "entende", "il faut que → Subjonctif. Schreibweise: que j'entende", ["spell"]),
]
gap_cards = []
for i, g in enumerate(GAPS):
    if g[1] is None:
        continue
    s, inf, mood, ans, why = g[:5]
    tags = g[5] if len(g) > 5 else []
    c = {"id": f"gap-{i}", "q": s, "sub": f"({vde(inf)})", "choose": {"options": [I, S], "ans": mood, "label": "Erst entscheiden"},
         "type": [{"label": "Form", "ans": ans}], "exact": True, "why": why}
    if tags:
        c["tags"] = tags
    gap_cards.append(c)

# Wille oder Wunsch? (Abschnitt 11 + Schwäche veux/voudrais)
WUNSCH = [
    ("Il faut que je trouve du travail.", "nécessité"),
    ("Je ne veux pas que ce soit pendant vos heures de travail.", "volonté"),
    ("Je voudrais que tu apprennes un métier.", "vœu"),
    ("Je veux que tu viennes.", "volonté"),
    ("Je voudrais que mon travail soit intéressant.", "vœu"),
    ("Il faut que vous essayiez de parler français.", "nécessité"),
]
wunsch_cards = [{"id": f"wu-{i}", "q": s, "choose": {"options": ["volonté", "vœu", "nécessité"], "ans": a},
                 "why": {"volonté": "je veux que = volonté (Wille)", "vœu": "je voudrais que = vœu (Wunsch)", "nécessité": "il faut que = nécessité"}[a],
                 "tags": ["veux-voudrais"]} for i, (s, a) in enumerate(WUNSCH)]

# ---------- 3. Neue Verben ----------
VERB_CARDS = [
    {"id": "boire-pres", "q": "boire · présent", "sub": "Alle Formen tippen",
     "type": [{"label": "je", "ans": "bois"}, {"label": "tu", "ans": "bois"}, {"label": "il", "ans": "boit"},
              {"label": "nous", "ans": "buvons"}, {"label": "vous", "ans": "buvez"}, {"label": "ils", "ans": "boivent"}],
     "exact": True, "why": "boire: bei nous/vous wird oi zu u + v"},
    {"id": "plaindre-pres", "q": "se plaindre · présent", "sub": "Alle Formen tippen",
     "type": [{"label": "je me", "ans": "plains"}, {"label": "tu te", "ans": "plains"}, {"label": "il se", "ans": "plaint"},
              {"label": "nous nous", "ans": "plaignons"}, {"label": "vous vous", "ans": "plaignez"}, {"label": "ils se", "ans": "plaignent"}],
     "exact": True, "why": "se plaindre: im Plural kommt gn"},
    {"id": "boire-imp", "q": "boire · imparfait", "type": [{"label": "je", "ans": "buvais"}], "exact": True},
    {"id": "boire-fut", "q": "boire · futur", "type": [{"label": "je", "ans": "boirai"}], "exact": True},
    {"id": "boire-cond", "q": "boire · conditionnel", "type": [{"label": "je", "ans": "boirais"}], "exact": True},
    {"id": "boire-subj", "q": "boire · subjonctif", "type": [{"label": "que je", "ans": "boive"}, {"label": "que nous", "ans": "buvions"}], "exact": True},
    {"id": "boire-pc", "q": "boire · passé composé", "type": [{"label": "j'ai", "ans": "bu"}], "exact": True},
    {"id": "boire-impe", "q": "boire · impératif", "type": [{"label": "(tu)", "ans": "bois"}, {"label": "(nous)", "ans": "buvons"}, {"label": "(vous)", "ans": "buvez"}], "exact": True},
    {"id": "plaindre-imp", "q": "se plaindre · imparfait", "type": [{"label": "je me", "ans": "plaignais"}], "exact": True},
    {"id": "plaindre-subj", "q": "se plaindre · subjonctif", "type": [{"label": "que je me", "ans": "plaigne"}], "exact": True},
    {"id": "plaindre-cond", "q": "se plaindre · conditionnel", "type": [{"label": "je me", "ans": "plaindrais"}], "exact": True},
    {"id": "plaindre-pc", "q": "se plaindre · passé composé", "type": [{"label": "je me suis", "ans": "plaint", "alt": ["plainte"]}], "exact": True},
]

for c in VERB_CARDS:
    v = "se plaindre" if c["id"].startswith("plaindre") else "boire"
    c["sub"] = vde(v) + (" · alle Formen tippen" if c["id"].endswith("-pres") else "")

# ---------- 4. Fragen ----------
QO = ["Qu'est-ce qui", "Qu'est-ce que", "Qui est-ce qui", "Qui est-ce que"]
WHY = {
    "Qu'est-ce qui": "Sache + direkt Verb (Subjekt) → qu'est-ce qui",
    "Qu'est-ce que": "Sache + erst Subjekt (Objekt) → qu'est-ce que (= Que …?)",
    "Qui est-ce qui": "Person + direkt Verb (Subjekt) → qui est-ce qui (= Qui …?)",
    "Qui est-ce que": "Person + erst Subjekt (Objekt) → qui est-ce que (= Qui … ?)",
}
FRAGEN = [
    # aus Abschnitt 4 und 10
    ("___ se passe ?", "Qu'est-ce qui", None),
    ("___ vient ?", "Qui est-ce qui", None),
    ("___ tu fais ?", "Qu'est-ce que", None),
    ("___ tu vois ?", "Qui est-ce que", "– Ma sœur."),
    ("___ tu aimerais faire plus tard ?", "Qu'est-ce que", None),
    ("___ te plaît dans ce métier ?", "Qu'est-ce qui", None),
    ("___ t'a aidé ?", "Qui est-ce qui", None),
    ("___ tu ferais si tu gagnais beaucoup d'argent ?", "Qu'est-ce que", None),
    # nach demselben Muster
    ("___ t'intéresse ?", "Qu'est-ce qui", "– L'informatique."),
    ("___ tu as rencontré ?", "Qui est-ce que", "– Mon prof."),
    ("___ fait du bruit ?", "Qu'est-ce qui", "– La machine."),
    ("___ ton frère regarde ?", "Qu'est-ce que", "– Un film."),
    ("___ a gagné le match ?", "Qui est-ce qui", "– Mon équipe."),
    ("___ vous invitez ?", "Qui est-ce que", "– Nos amis."),
    ("___ te fait peur ?", "Qu'est-ce qui", "– Le robot."),
    ("___ tu cherches ?", "Qu'est-ce que", "– Mes clés."),
]
fragen_cards = []
for i, (s, a, hint) in enumerate(FRAGEN):
    c = {"id": f"fr-{i}", "q": s, "choose": {"options": QO, "ans": a}, "why": WHY[a] + ". Nach qui kommt direkt ein Verb, nach que erst ein Subjekt."}
    if hint:
        c["sub"] = hint
    fragen_cards.append(c)
fragen_cards += [
    {"id": "fr-que", "q": "Que fais-tu ? ist die Kurzform von …", "choose": {"options": QO, "ans": "Qu'est-ce que"},
     "why": "Que ist nur Kurzform von qu'est-ce que, nicht von qu'est-ce qui.", "tags": ["que-kurz"]},
    {"id": "fr-qui1", "q": "Qui vient ? = ___ vient ?", "choose": {"options": QO, "ans": "Qui est-ce qui"}, "why": "Qui vient ? = Qui est-ce qui vient ?", "tags": ["que-kurz"]},
    {"id": "fr-qui2", "q": "Qui vois-tu ? = ___ tu vois ?", "choose": {"options": QO, "ans": "Qui est-ce que"}, "why": "Qui vois-tu ? = Qui est-ce que tu vois ?", "tags": ["que-kurz"]},
    {"id": "fr-qsp", "q": "Que se passe ? Gibt es nicht. Richtig ist: ___ se passe ?", "choose": {"options": QO, "ans": "Qu'est-ce qui"},
     "why": "qu'est-ce qui hat keine Kurzform mit Que.", "tags": ["que-kurz"]},
]

# ---------- 5. Si-Sätze ----------
# (Satz mit zwei Lücken, Art, Infinitive, Antworten [si-Teil, Hauptsatz], erlaubte Präsens-Form im Hauptsatz bei real)
SI = [
    ("Si mes parents ___ d'accord, je ___ en vacances avec ma meilleure amie.", "irreal", ("être", "partir"), ("étaient", "partirais"), None),
    ("Si Mehdi ___ à faire un stage à la télé, ses parents ___ très fiers de lui.", "irreal", ("réussir", "être"), ("réussissait", "seraient"), None),
    ("Si Gina ___ déjà 18 ans, elle ___ vivre seule loin de la ville.", "irreal", ("avoir", "aller"), ("avait", "irait"), None),
    ("Si Adrian ___ plus doué pour la musique, il ___ des musiques de film.", "irreal", ("être", "composer"), ("était", "composerait"), None),
    ("Si Sophie ___ plus souvent ses devoirs de maths, elle ___ des meilleures notes dans cette matière.", "irreal", ("faire", "avoir"), ("faisait", "aurait"), None),
    ("Si nous ___ rester plus longtemps en France, nous ___ le français plus vite.", "irreal", ("pouvoir", "apprendre"), ("pouvions", "apprendrions"), None),
    ("Si j'___ le temps, je ___ à ta fête.", "irreal", ("avoir", "venir"), ("avais", "viendrais"), None),
    ("Si j'___ le temps, je ___ à ta fête.", "real", ("avoir", "venir"), ("ai", "viendrai"), "viens"),
    ("Si j'___ beaucoup d'argent, je ___.", "irreal", ("avoir", "voyager"), ("avais", "voyagerais"), None),
    ("Qu'est-ce que tu ___ si tu ___ beaucoup d'argent ?", "irreal", ("faire", "gagner"), ("ferais", "gagnais"), None),
    # Real-Versionen nach demselben Muster
    ("Si mes parents ___ d'accord, je ___ en vacances avec ma meilleure amie.", "real", ("être", "partir"), ("sont", "partirai"), "pars"),
    ("Si Mehdi ___ à faire un stage à la télé, ses parents ___ très fiers de lui.", "real", ("réussir", "être"), ("réussit", "seront"), "sont"),
    ("Si Adrian ___ plus doué pour la musique, il ___ des musiques de film.", "real", ("être", "composer"), ("est", "composera"), "compose"),
    ("Si Sophie ___ plus souvent ses devoirs de maths, elle ___ des meilleures notes dans cette matière.", "real", ("faire", "avoir"), ("fait", "aura"), "a"),
    ("Si nous ___ rester plus longtemps en France, nous ___ le français plus vite.", "real", ("pouvoir", "apprendre"), ("pouvons", "apprendrons"), "apprenons"),
]
si_cards = []
for i, (s, kind, infs, ans, pres) in enumerate(SI):
    first_si = s.startswith("Si")
    lab = ["si-Satz", "Hauptsatz"] if first_si else ["Hauptsatz", "si-Satz"]
    rule = "real: si + présent, Hauptsatz présent oder futur simple" if kind == "real" else "irreal: si + imparfait, Hauptsatz conditionnel"
    t = [{"label": f"{lab[0]} ({vde(infs[0])})", "ans": ans[0]}, {"label": f"{lab[1]} ({vde(infs[1])})", "ans": ans[1]}]
    if pres:
        t[1]["alt"] = [pres]
    si_cards.append({"id": f"si-{i}", "q": s, "sub": kind, "type": t, "exact": True,
                     "why": rule + ". Nach si nie futur/conditionnel."})

# ---------- 6. Ça me ... ----------
CA = {
    # 1:1 wie in der .md (Abschnitt 6), Schrägstrich-Varianten bleiben zusammen
    "gut": ["ça me fait rire / rigoler / m'amuser", "ça me fait rêver", "ça me fait du bien", "ça me rend heureux/heureuse",
            "ça me rend fier/fière", "ça me met de bonne humeur", "ça me donne envie de rire"],
    "neutral": ["ça m'est égal", "ça ne m'intéresse pas", "ça me fait réfléchir", "ça me surprend"],
    "traurig": ["ça me rend triste", "ça me rend malade", "ça me donne envie de pleurer"],
    "wütend": ["ça m'énerve", "ça me dérange", "ça me stresse", "ça me met en colère", "ça me met de mauvaise humeur", "ça me rend fou/folle",
               "ça me rend agressif/agressive", "ça me donne envie de crier / râler", "ça m'empêche de dormir / travailler"],
    "Angst": ["ça me fait peur"],
}
# Situationen nach dem Satzmuster "Quand + Situation, ça me …" (Wirkung als Hinweis, damit es eine Lösung gibt)
SIT = [
    ("Quand quelqu'un est en retard, ___.", "Du wirst sauer.", "ça m'énerve", ["spell"]),
    ("Quand je regarde un film comique, ___.", "Du musst lachen.", "ça me fait rire / rigoler / m'amuser", []),
    ("Quand j'écoute de la musique, ___.", "Es tut dir gut.", "ça me fait du bien", []),
    ("Quand je regarde un film d'horreur, ___.", "Du hast Angst.", "ça me fait peur", []),
    ("Quand mon chat est malade, ___.", "Du wirst traurig.", "ça me rend triste", ["me-mest"]),
    ("Quand mes voisins font du bruit la nuit, ___.", "Du kannst nicht schlafen.", "ça m'empêche de dormir / travailler", []),
    ("Quand je pense aux vacances, ___.", "Du träumst.", "ça me fait rêver", []),
    ("Quand j'ai une bonne note, ___.", "Du bist stolz.", "ça me rend fier/fière", ["me-mest"]),
    ("Quand on parle de football, ___.", "Ist dir egal.", "ça m'est égal", ["me-mest"]),
    ("Quand j'ai beaucoup d'examens, ___.", "Du hast Stress.", "ça me stresse", []),
    ("Quand il fait beau, ___.", "Du hast gute Laune.", "ça me met de bonne humeur", []),
    ("Quand je lis un livre de philosophie, ___.", "Du denkst nach.", "ça me fait réfléchir", []),
    ("Quand quelqu'un est injuste, ___.", "Du wirst wütend.", "ça me met en colère", ["spell"]),
    ("Quand mon frère prend mes affaires, ___.", "Du wirst verrückt.", "ça me rend fou/folle", ["me-mest"]),
    ("Quand je regarde un film triste, ___.", "Du möchtest weinen.", "ça me donne envie de pleurer", ["me-mest"]),
    ("Quand on parle de politique, ___.", "Interessiert dich nicht.", "ça ne m'intéresse pas", []),
    ("Quand je travaille en équipe, ___.", "Du bist glücklich.", "ça me rend heureux/heureuse", ["me-mest"]),
    ("Quand le train est en retard, ___.", "Es stört dich.", "ça me dérange", ["spell"]),
]
ALLCA = [x for g in CA.values() for x in g]
cat_of = {x: k for k, g in CA.items() for x in g}
came_cards = []
for i, (s, hint, ans, tags) in enumerate(SIT):
    # Ablenker: andere Kategorien, bei "me rend/me donne" zusätzlich die Falle mit m'est
    others = [x for x in ALLCA if cat_of[x] != cat_of[ans]]
    trap = ans.replace("ça me ", "ça m'est ") if ans.startswith("ça me rend") or ans.startswith("ça me donne") else None
    c = {"id": f"ca-{i}", "q": s, "sub": hint, "choose": {"options": [ans] + ([trap] if trap else []), "ans": ans},
         "why": f"Wirkung {cat_of[ans]}: {ans}" + (". m'est nur bei ça m'est égal." if trap or ans == "ça m'est égal" else ""), "pool": others}
    if tags:
        c["tags"] = tags
    came_cards.append(c)

# me oder m'est? Jeder Ausdruck aus Abschnitt 6 mit Lücke nach ça
mest_cards = []
for i, x in enumerate(ALLCA):
    if x.startswith("ça ne m'"):
        continue
    if x.startswith("ça m'est "):
        ans, rest = "m'est", x[len("ça m'est "):]
    elif x.startswith("ça m'"):
        ans, rest = "m'", x[len("ça m'"):]
    else:
        ans, rest = "me", x[len("ça me "):]
    mest_cards.append({"id": f"me-{i}", "q": f"ça ___ {rest}" if ans != "m'" else f"ça ___{rest}", "choose": {"options": ["me", "m'", "m'est"], "ans": ans},
                       "why": "m'est NUR bei ça m'est égal. m' vor Vokal (ça m'énerve), sonst me.", "tags": ["me-mest"]})

# ---------- 7. Mode de vie: qui / que / où ----------
MV = [
    ("habiter dans un village ___ compte 1000 habitants", "qui"),
    ("habiter dans un village ___ je connais tout le monde", "où"),
    ("habiter dans un village ___ il n'y a rien", "où"),
    ("habiter dans un village ___ il n'y a pas de bruit", "où"),
    ("habiter dans le centre-ville ___ compte 500 000 habitants", "qui"),
    ("habiter dans le centre-ville ___ fait rêver", "qui"),
    ("habiter dans le centre-ville ___ les gens sont stressés", "où"),
    ("habiter dans le centre-ville ___ la vie est chère", "où"),
    ("habiter dans la banlieue ___ beaucoup de gens n'ont pas de travail", "où"),
    ("habiter dans la banlieue ___ les habitants s'entendent bien", "où"),
    ("dans un quartier ___ il y a des cafés et des magasins", "où"),
    ("dans un quartier ___ on peut sortir le soir", "où"),
    ("dans un quartier ___ a une bonne réputation", "qui"),
    ("dans un quartier ___ me plaît beaucoup", "qui"),
    ("dans un immeuble ___ est moderne", "qui"),
    ("dans un appartement ___ est grand", "qui"),
    ("dans un appartement d'___ on a une belle vue", "où"),
    ("vivre dans une région ___ il fait froid en hiver", "où"),
    ("vivre sur une île ___ se trouve au bord de la mer", "qui"),
    ("vivre sur une île ___ est loin de tout", "qui"),
    ("vivre sur une île ___ tout dépend du temps", "où"),
    # nach dem Muster "que + Subjekt"
    ("C'est une ville ___ j'aime beaucoup.", "que"),
    ("C'est un quartier ___ mes amis connaissent bien.", "que"),
    ("C'est la maison ___ mes parents ont achetée.", "que"),
]
mv_cards = [{"id": f"mv-{i}", "q": s, "choose": {"options": ["qui", "que", "où"], "ans": a},
             "why": {"qui": "qui + Verb", "que": "que + Subjekt", "où": "où + Ort"}[a]} for i, (s, a) in enumerate(MV)]

# ---------- 8. Vokabeln ----------
VOC_RAW = "faire du bien à qn – jdm gut tun · intéresser qn – jdn interessieren · un avantage – ein Vorteil · un inconvénient – ein Nachteil · être prêt(e) à + inf – bereit sein · un éducateur/une éducatrice – Erzieher/in · un infirmier/une infirmière – Krankenpfleger/in · se renseigner sur qn/qc – sich informieren · aller à qn – (jdm) passen · la qualité – die Qualität, gute Eigenschaft · envoyer qc à qn – jdm etw. schicken · le rendez-vous – das Treffen, der Termin · forcément – zwangsläufig · depuis que – seit, seitdem · nettoyer qc – putzen · faire peur à qn – jdm Angst machen · au contraire – im Gegenteil · poser sa candidature (pour qc) – sich bewerben · physiquement – körperlich · ne … que – nur, erst · prouver qc à qn – beweisen · le robot – der Roboter · de plus en plus – immer mehr · programmer qc – programmieren · l'informatique (f) – die Informatik · se spécialiser dans qc – sich spezialisieren · sauver qn/qc – retten · rater qc – verpassen, durchfallen (≠ réussir) · un examen – eine Prüfung · motivé(e) – motiviert · le début – der Anfang (≠ la fin) · permettre à qn de + inf – erlauben, ermöglichen · la lune – der Mond · le nombre – die Anzahl, Zahl"
VOC = [dict(zip(("fr", "de"), x.split(" – "))) for x in VOC_RAW.split(" · ")]
assert len(VOC) == 34, len(VOC)

PAIRS_DE = {
    "prendre des décisions": "Entscheidungen treffen", "travailler en équipe": "im Team arbeiten",
    "gagner beaucoup d'argent": "viel Geld verdienen", "s'adapter à de nouvelles situations": "sich an neue Situationen anpassen",
    "faire un stage": "ein Praktikum machen", "poser sa candidature": "sich bewerben", "trouver une solution": "eine Lösung finden",
    "rater un examen": "durch eine Prüfung fallen", "programmer des jeux vidéo": "Videospiele programmieren", "sauver des vies": "Leben retten",
    "être doué(e) pour un métier": "für einen Beruf begabt sein", "avoir des horaires flexibles": "flexible Arbeitszeiten haben",
}
PAIRS = ["prendre des décisions", "travailler en équipe", "gagner beaucoup d'argent", "s'adapter à de nouvelles situations", "faire un stage",
         "poser sa candidature", "trouver une solution", "rater un examen", "programmer des jeux vidéo", "sauver des vies",
         "être doué(e) pour un métier", "avoir des horaires flexibles"]
def split_pair(p):
    if p.startswith("s'adapter"):
        return "s'adapter", p[len("s'adapter "):]
    v, rest = p.split(" ", 1)
    return v, rest
pair_cards = []
verbs = [split_pair(p)[0] for p in PAIRS]
for i, p in enumerate(PAIRS):
    v, rest = split_pair(p)
    pair_cards.append({"id": f"wp-{i}", "q": f"___ {rest}", "sub": "Wortpaar: " + PAIRS_DE[p], "choose": {"options": [v], "ans": v}, "pool": [x for x in verbs if x != v], "why": f"{p} = {PAIRS_DE[p]} ({vde(v)})"})

# ---------- Hörverstehen ----------
DICT = [
    "Je veux que tu viennes.", "Il faut que je parte.", "J'ai peur qu'il soit malade.", "Si j'avais le temps, je viendrais à ta fête.",
    "Quand quelqu'un est en retard, ça m'énerve.", "Qu'est-ce qui te plaît dans ce métier ?", "Est-ce que tu as déjà fait un stage ?",
    "Je suis content que mes parents me fassent confiance.", "J'espère que je trouverai un stage.", "Quand je travaille en équipe, ça me rend heureux.",
    "Je voudrais que mon travail soit intéressant.", "Je pars avant qu'il vienne.",
]
QUEST = [
    ("Si Gina avait déjà 18 ans, elle irait vivre seule loin de la ville.", "Was würde Gina tun?", ["Allein, weit weg von der Stadt leben", "Bei ihren Eltern bleiben", "Den Führerschein machen", "Im Ausland studieren"]),
    ("Si Mehdi réussissait à faire un stage à la télé, ses parents seraient très fiers de lui.", "Wo möchte Mehdi ein Praktikum machen?", ["Beim Fernsehen", "Im Krankenhaus", "In einer Schule", "Bei der Zeitung"]),
    ("Si Adrian était plus doué pour la musique, il composerait des musiques de film.", "Was würde Adrian machen?", ["Filmmusik komponieren", "Filme drehen", "Gitarre unterrichten", "In einer Band singen"]),
    ("Si Sophie faisait plus souvent ses devoirs de maths, elle aurait des meilleures notes dans cette matière.", "In welchem Fach hätte Sophie bessere Noten?", ["Mathe", "Französisch", "Deutsch", "Englisch"]),
    ("Si nous pouvions rester plus longtemps en France, nous apprendrions le français plus vite.", "Was würde schneller gehen?", ["Französisch lernen", "Nach Hause fahren", "Freunde finden", "Geld verdienen"]),
    ("Si mes parents étaient d'accord, je partirais en vacances avec ma meilleure amie.", "Mit wem würde die Person in Urlaub fahren?", ["Mit der besten Freundin", "Mit den Eltern", "Mit der Klasse", "Allein"]),
    ("Quand quelqu'un est en retard, ça m'énerve.", "Was nervt die Person?", ["Wenn jemand zu spät kommt", "Wenn es regnet", "Wenn jemand laut ist", "Wenn der Bus voll ist"]),
    ("Je suis content que mes parents me fassent confiance.", "Worüber freut sich die Person?", ["Ihre Eltern vertrauen ihr", "Sie hat Ferien", "Sie hat eine gute Note", "Sie bekommt ein Geschenk"]),
]
listen_cards = [{"id": f"di-{i}", "q": "Was hörst du? Schreib den Satz.", "say": s, "type": [{"ans": s}], "dict": True,
                 **({"tags": ["spell"]} if "quelqu'un" in s or "retard" in s else {})} for i, s in enumerate(DICT)]
listen_cards += [{"id": f"lq-{i}", "q": q, "say": s, "choose": {"options": o, "ans": o[0]}, "why": s} for i, (s, q, o) in enumerate(QUEST)]

# ---------- Lernzettel / Check ----------
def tbl(head, rows, h=None):
    d = {"head": head, "rows": rows}
    if h: d["h"] = h
    return d

TOPICS = [
    {"id": "w1", "title": "Subjonctif – wann?", "sheet": [
        {"text": "Nach Auslöser + que:"},
        tbl(["Gruppe", "Auslöser", "Beispiel"], [
            ["Wille", "je veux que, je voudrais que, je préfère que, j'aimerais que, désirer que, souhaiter que, avoir envie que, accepter que, refuser que, permettre que, interdire que, demander que, proposer que", "Je veux que tu viennes."],
            ["Notwendigkeit", "il faut que, il est nécessaire que, il est temps que", "Il faut que je parte."],
            ["Gefühl", "je suis content(e)/heureux(-se)/triste/déçu(e)/surpris(e)/inquiet(-iète) que, j'ai peur que, ça m'énerve que", "J'ai peur qu'il soit malade."],
            ["Beurteilung", "c'est bien/normal/important/possible/bête/dommage/génial que, je trouve bien que, ça me plaît que, c'est une chance que", "C'est normal que tu sois là."],
            ["Konjunktionen", "pour que, bien que, sans que, avant que, jusqu'à ce que", "Je pars avant qu'il vienne."],
        ]),
        {"note": "Indicatif (KEIN Subjonctif) nach: je pense que, je crois que, je suis sûr(e) que, je suis convaincu(e) que, je trouve que (ohne Adjektiv), j'espère que (+ meist futur), parce que, il faut savoir que."},
        {"note": "Gleiches Subjekt → Infinitiv: Je veux partir. / pour faire / avant de faire / sans faire."},
        tbl(["Satz", "Art"], [["Il faut que je trouve du travail", "nécessité"], ["Je ne veux pas que ce soit pendant vos heures de travail", "volonté"], ["Je voudrais que tu apprennes un métier", "vœu"]], "Wille oder Wunsch?"),
    ]},
    {"id": "w2", "title": "Subjonctif – Bildung", "sheet": [
        {"text": "ils-Form Präsens, -ent weg, Endungen -e, -es, -e, -ions, -iez, -ent. nous/vous = Form des Imparfait."},
        {"list": ["finir (beenden): ils finissent → que je finisse", "venir (kommen): ils viennent → que je vienne, que nous venions",
                  "prendre (nehmen) → que je prenne, que nous prenions", "attendre (warten) → que j'attende", "dormir (schlafen) → que je dorme",
                  "croire (glauben) → que je croie, que nous croyions", "acheter (kaufen) → que j'achète, que nous achetions",
                  "lire (lesen) → que je lise", "connaître (kennen) → que je connaisse", "entendre (hören) → que j'entende", "offrir (schenken, anbieten) → que j'offre"]},
        tbl(["Verb", "que je", "que tu", "qu'il", "que nous", "que vous", "qu'ils"], [[f"{v} ({DE[v]})"] + f for v, f in IRR.items()], "Sonderformen"),
        {"note": "falloir (nötig sein) → qu'il faille; pleuvoir (regnen) → qu'il pleuve."},
        tbl(["Verb", "deutsch"], [[v, DE[v]] for v in sorted(DE, key=lambda x: unicodedata.normalize("NFD", x.removeprefix("se ").removeprefix("s'"))) if v not in ("se plaindre", "boire")], "Alle Verben aus den Übungen"),
    ]},
    {"id": "w3", "title": "Neue Verben: boire, se plaindre", "sheet": [
        tbl(["Form", "boire (trinken)"], [["présent", "je bois, tu bois, il boit, nous buvons, vous buvez, ils boivent"], ["imparfait", "je buvais"], ["futur", "je boirai"],
                                ["conditionnel", "je boirais"], ["subjonctif", "que je boive, que nous buvions"], ["passé composé", "j'ai bu"], ["impératif", "bois, buvons, buvez"]]),
        tbl(["Form", "se plaindre (sich beschweren)"], [["présent", "je me plains, tu te plains, il se plaint, nous nous plaignons, vous vous plaignez, ils se plaignent"], ["imparfait", "je me plaignais"],
                                      ["subjonctif", "que je me plaigne"], ["conditionnel", "je me plaindrais"], ["passé composé", "je me suis plaint(e)"]]),
    ]},
    {"id": "w4", "title": "Fragen", "sheet": [
        tbl(["", "Sache (was?)", "Person (wer?)"], [["+ Verb (Subjekt)", "Qu'est-ce qui se passe ?", "Qui est-ce qui vient ? (= Qui vient ?)"],
                                                    ["+ Subjekt (Objekt)", "Qu'est-ce que tu fais ? (= Que fais-tu ?)", "Qui est-ce que tu vois ? (= Qui vois-tu ?)"]]),
        {"note": "Regel: nach qui kommt direkt ein Verb, nach que kommt erst ein Subjekt."},
    ]},
    {"id": "w5", "title": "Bedingungssätze", "sheet": [
        tbl(["Art", "si-Satz", "Hauptsatz", "Beispiel"], [["real", "présent", "présent / futur simple", "Si j'ai le temps, je viendrai à ta fête."],
                                                         ["irreal", "imparfait", "conditionnel", "Si j'avais le temps, je viendrais à ta fête."]]),
        {"note": "Nach si nie futur/conditionnel. s'il, s'ils, aber si elle, si elles, si on. si = falls (Bedingung), quand = (immer) wenn (Zeit). si-Satz vor oder nach dem Hauptsatz."},
        {"h": "Übungssätze (irreal)", "list": ["Si mes parents étaient d'accord, je partirais en vacances avec ma meilleure amie.",
                                              "Si Mehdi réussissait à faire un stage à la télé, ses parents seraient très fiers de lui.",
                                              "Si Gina avait déjà 18 ans, elle irait vivre seule loin de la ville.",
                                              "Si Adrian était plus doué pour la musique, il composerait des musiques de film.",
                                              "Si Sophie faisait plus souvent ses devoirs de maths, elle aurait des meilleures notes dans cette matière.",
                                              "Si nous pouvions rester plus longtemps en France, nous apprendrions le français plus vite."]},
    ]},
    {"id": "w6", "title": "Ça me … (Décrire l'effet)", "sheet": [
        tbl(["Wirkung", "Ausdrücke"], [
            ["gut", "ça me fait rire / rigoler / m'amuser · ça me fait rêver · ça me fait du bien · ça me rend heureux/heureuse · ça me rend fier/fière · ça me met de bonne humeur · ça me donne envie de rire"],
            ["neutral", "ça m'est égal · ça ne m'intéresse pas · ça me fait réfléchir · ça me surprend"],
            ["traurig", "ça me rend triste · ça me rend malade · ça me donne envie de pleurer"],
            ["wütend", "ça m'énerve · ça me dérange · ça me stresse · ça me met en colère · ça me met de mauvaise humeur · ça me rend fou/folle · ça me rend agressif/agressive · ça me donne envie de crier / râler · ça m'empêche de dormir / travailler"],
            ["Angst", "ça me fait peur"],
        ]),
        {"note": "Satzmuster: Quand + Situation, ça me … (Quand quelqu'un est en retard, ça m'énerve.)"},
        {"note": "m'est NUR bei ça m'est égal. Also ça me rend, ça me donne, nie ça m'est rend."},
    ]},
    {"id": "w7", "title": "Mode de vie", "sheet": [
        tbl(["Wo", "Beschreibung"], [
            ["habiter à la campagne", "dans un village qui compte 1000 habitants, où je connais tout le monde, où il n'y a rien, où il n'y a pas de bruit, près de la nature, à côté d'une forêt, dans une ferme avec des animaux, dans une maison avec un jardin, où je dépends des transports en commun"],
            ["habiter dans le centre-ville", "qui compte 500 000 habitants, qui fait rêver, où les gens sont stressés, où la vie est chère, où il y a plein d'activités pour les jeunes"],
            ["habiter dans la banlieue", "où beaucoup de gens n'ont pas de travail, où les gens ont des cultures différentes, où les habitants s'entendent bien/mal"],
            ["dans un quartier", "où il y a des cafés et des magasins, où on peut sortir le soir, où l'ambiance est sympa, où il y a beaucoup/peu de voitures, qui a une bonne/mauvaise réputation, qui me plaît beaucoup"],
            ["dans un immeuble", "au 1er étage, qui est moderne/vieux"],
            ["dans un appartement", "qui est grand/petit, d'où on a une belle vue"],
            ["vivre à la montagne", "dans une région où il y a beaucoup de neige / où il fait froid en hiver"],
            ["vivre sur une île", "qui se trouve au bord de la mer / au milieu de l'océan, qui est loin de tout, où tout dépend du temps"],
        ]),
        {"note": "Relativ: qui + Verb, que + Subjekt, où + Ort."},
    ]},
    {"id": "w8", "title": "Vokabeln Unité 2 L1", "sheet": [
        tbl(["français", "deutsch"], [[v["fr"], v["de"]] for v in VOC], "Liste des mots S. 166–167"),
        {"h": "Wortpaare (Klassenarbeit)", "list": PAIRS},
        {"note": "Kein Lernwortschatz (weglassen): le/la cordiste, l'intelligence artificielle, la voiture autonome"},
    ]},
    {"id": "w9", "title": "Meinung äußern", "sheet": [
        {"list": ["À mon avis / Selon moi / Je pense que + indicatif / Je ne pense pas que + subjonctif / Il est important que + subjonctif",
                  "D'abord / Ensuite / De plus / Par exemple", "parce que / car", "donc / c'est pourquoi", "Cependant / Pourtant",
                  "En conclusion / Pour conclure", "Il faudrait que + subjonctif / On pourrait + infinitif"]},
    ]},
    {"id": "w10", "title": "Interview-Bausteine", "sheet": [
        {"h": "Fragen", "list": ["Qu'est-ce que tu aimerais faire plus tard ?", "Qu'est-ce qui te plaît dans ce métier ?", "Qui est-ce qui t'a aidé ?",
                                 "Est-ce que tu as déjà fait un stage ?", "Qu'est-ce que tu ferais si tu gagnais beaucoup d'argent ?"]},
        {"h": "Antworten", "list": ["Je voudrais que mon travail soit intéressant.", "Quand je travaille en équipe, ça me rend heureux.",
                                    "Je suis content que mes parents me fassent confiance.", "J'ai peur de rater mon examen.",
                                    "Si j'avais beaucoup d'argent, je voyagerais.", "J'espère que je trouverai un stage."]},
        {"note": "Start: Bonjour, merci d'être là ! · Ende: Merci pour l'interview, bonne chance !"},
    ]},
    {"id": "w11", "title": "Hörverstehen", "sheet": [
        {"text": "Im Üben-Tab unter Hören liest dir die App Sätze vor. Du schreibst, was du hörst, oder beantwortest eine Frage."},
    ]},
]
OVERVIEW = ["Hörverstehen", "Textproduktion (wahrscheinlich: ein Interview schreiben) mit aktueller Grammatik", "Neue Verben: boire, se plaindre",
            "Subjonctif bilden + Subjonctif oder Indicatif", "Vokabeln Unité 2 L1 (Liste des mots S. 166–167)",
            "Wortschatztrainer S. 19 (Décrire l'effet) und S. 21 (Parler de son mode de vie)", "Fragen: qu'est-ce qui/que, qui est-ce qui/que",
            "Bedingungssätze (Buch S. 48–49)"]

# ---------- Modi ----------
MODES = {
    "subj-reg": {"title": "Subjonctif: regelmäßige Formen", "intro": "Verb und Person stehen da. Tippe die Subjonctif-Form.", "cards": subj_reg},
    "subj-irr": {"title": "Subjonctif: Sonderformen", "intro": "Die 7 Sonderformen plus falloir und pleuvoir.", "cards": subj_irr},
    "subj": {"title": "Subjonctif-Formen", "intro": "Verb und Person stehen da. Tippe die Form. Sonderformen kommen extra oft.", "cards": subj_reg + subj_irr},
    "ind-subj": {"title": "Indicatif oder Subjonctif?", "intro": "Erst entscheiden, dann die Form tippen.", "cards": gap_cards},
    "wunsch": {"title": "Wille, Wunsch oder Notwendigkeit?", "intro": "je veux que = volonté, je voudrais que = vœu, il faut que = nécessité.", "cards": wunsch_cards},
    "verbes": {"title": "boire und se plaindre", "intro": "Alle Formen tippen.", "cards": VERB_CARDS},
    "fragen": {"title": "Fragen", "intro": "qu'est-ce qui, qu'est-ce que, qui est-ce qui oder qui est-ce que?", "cards": fragen_cards},
    "si": {"title": "Si-Sätze", "intro": "real oder irreal steht da. Tippe beide Verben in der richtigen Zeit.", "cards": si_cards},
    "came": {"title": "Ça me …", "intro": "Welcher Ausdruck passt zur Situation?", "cards": came_cards, "pool": True},
    "mest": {"title": "me oder m'est?", "intro": "Die Falle: m'est nur bei ça m'est égal.", "cards": mest_cards},
    "ca-all": {"title": "Ça me … komplett", "intro": "Situationen und die me/m'est-Falle gemischt.", "cards": came_cards + mest_cards, "pool": True},
    "modevie": {"title": "Mode de vie: qui, que oder où?", "intro": "qui + Verb, que + Subjekt, où + Ort.", "cards": mv_cards},
    "vocab": {"title": "Vokabeln", "intro": "Unité 2 L1. Akzente sind egal, ein Tippfehler auch.", "vocab": VOC},
    "paires": {"title": "Wortpaare", "intro": "Welches Verb gehört dazu?", "cards": pair_cards, "pool": True},
    "listen": {"title": "Hörverstehen", "intro": "Hör zu und schreib, was du hörst, oder beantworte die Frage.", "cards": listen_cards, "listen": True},
}
for m in MODES.values():
    m.setdefault("pass", 0.8)

def D(mode, **kw):
    return {"kind": "drill", "mode": mode, **kw}
def SH(t):
    return {"kind": "sheet", "topic": t}

PATH = [
    {"id": "f1", "title": "Subjonctif bilden", "goal": "ils-Form, -ent weg, Endungen. nous/vous wie Imparfait. Dazu die 7 Sonderformen.", "steps": [
        {"id": "f1a", "n": "Regel ansehen", "d": "Bildung und Sonderformen", "route": SH("w2")},
        {"id": "f1b", "n": "Regelmäßige Formen", "d": "Verb + Person, Form tippen", "route": D("subj-reg")},
        {"id": "f1c", "n": "Sonderformen", "d": "sois, aie, fasse, aille, puisse, sache, veuille", "route": D("subj-irr")},
        {"id": "f1d", "n": "Komplette Aufgabe", "d": "Alle Formen gemischt, ohne Hilfe", "exam": True, "route": D("subj", exam=True)},
    ]},
    {"id": "f2", "title": "Subjonctif oder Indicatif", "goal": "Nach welchen Auslösern kommt der Subjonctif, nach welchen nicht?", "steps": [
        {"id": "f2a", "n": "Auslöser ansehen", "d": "Wille, Notwendigkeit, Gefühl, Beurteilung, Konjunktion", "route": {"kind": "table", "tid": "ft1", "view": "look"}},
        {"id": "f2b", "n": "Auslöser sortieren", "d": "Ausdrücke in die Gruppen ziehen", "route": {"kind": "table", "tid": "ft1", "view": "learn"}},
        {"id": "f2c", "n": "Indicatif oder Subjonctif?", "d": "Erst entscheiden, dann Form tippen", "route": D("ind-subj")},
        {"id": "f2d", "n": "Wille oder Wunsch?", "d": "je veux que oder je voudrais que", "route": D("wunsch")},
        {"id": "f2e", "n": "Komplette Aufgabe", "d": "Lückensätze ohne Hilfe", "exam": True, "route": D("ind-subj", exam=True)},
    ]},
    {"id": "f3", "title": "Neue Verben", "goal": "boire und se plaindre in allen Zeiten.", "steps": [
        {"id": "f3a", "n": "Formen ansehen", "d": "boire, se plaindre", "route": SH("w3")},
        {"id": "f3b", "n": "Formen tippen", "d": "Mit Hilfe", "route": D("verbes")},
        {"id": "f3c", "n": "Komplette Aufgabe", "d": "Alle Formen ohne Hilfe", "exam": True, "route": D("verbes", exam=True)},
    ]},
    {"id": "f4", "title": "Fragen", "goal": "qu'est-ce qui/que, qui est-ce qui/que.", "steps": [
        {"id": "f4a", "n": "Tabelle ansehen", "d": "Sache oder Person, Subjekt oder Objekt", "route": SH("w4")},
        {"id": "f4b", "n": "Fragen üben", "d": "Mit Erklärung", "route": D("fragen")},
        {"id": "f4c", "n": "Komplette Aufgabe", "d": "Ohne Hilfe", "exam": True, "route": D("fragen", exam=True)},
    ]},
    {"id": "f5", "title": "Si-Sätze", "goal": "real: présent + présent/futur. irreal: imparfait + conditionnel.", "steps": [
        {"id": "f5a", "n": "Regel ansehen", "d": "real und irreal", "route": SH("w5")},
        {"id": "f5b", "n": "Si-Sätze üben", "d": "Beide Verben tippen", "route": D("si")},
        {"id": "f5c", "n": "Komplette Aufgabe", "d": "Ohne Hilfe", "exam": True, "route": D("si", exam=True)},
    ]},
    {"id": "f6", "title": "Ça me …", "goal": "Die Wirkung beschreiben. m'est nur bei ça m'est égal.", "steps": [
        {"id": "f6a", "n": "Ausdrücke ansehen", "d": "gut, neutral, traurig, wütend, Angst", "route": SH("w6")},
        {"id": "f6b", "n": "Situation → Ausdruck", "d": "Was passt?", "route": D("came")},
        {"id": "f6c", "n": "Falle: me oder m'est?", "d": "Deine Schwäche", "route": D("mest")},
        {"id": "f6d", "n": "Komplette Aufgabe", "d": "Gemischt, ohne Hilfe", "exam": True, "route": D("ca-all", exam=True)},
    ]},
    {"id": "f7", "title": "Mode de vie", "goal": "Über den Wohnort sprechen. qui + Verb, que + Subjekt, où + Ort.", "steps": [
        {"id": "f7a", "n": "Ausdrücke ansehen", "d": "campagne, centre-ville, banlieue …", "route": SH("w7")},
        {"id": "f7b", "n": "qui, que oder où?", "d": "Mit Hilfe", "route": D("modevie")},
        {"id": "f7c", "n": "Komplette Aufgabe", "d": "Ohne Hilfe", "exam": True, "route": D("modevie", exam=True)},
    ]},
    {"id": "f8", "title": "Vokabeln", "goal": "Unité 2 L1, 34 Wörter und die Wortpaare.", "steps": [
        {"id": "f8a", "n": "Liste ansehen", "d": "Liste des mots S. 166–167", "route": SH("w8")},
        {"id": "f8b", "n": "fr → de auswählen", "d": "Was heißt das?", "route": D("vocab")},
        {"id": "f8c", "n": "de → fr auswählen", "d": "Wie heißt das auf Französisch?", "route": D("vocab", rev=True)},
        {"id": "f8d", "n": "de → fr schreiben", "d": "Selbst tippen", "route": D("vocab", rev=True, typing=True)},
        {"id": "f8e", "n": "Wortpaare", "d": "Welches Verb gehört dazu?", "route": D("paires")},
        {"id": "f8f", "n": "Komplette Aufgabe", "d": "de → fr schreiben, ohne Hilfe", "exam": True, "route": D("vocab", rev=True, typing=True, exam=True)},
    ]},
    {"id": "f9", "title": "Interview schreiben", "goal": "Hörverstehen und Textproduktion wie im Test.", "steps": [
        {"id": "f9a", "n": "Bausteine ansehen", "d": "Fragen, Antworten, Start, Ende", "route": SH("w10")},
        {"id": "f9b", "n": "Meinung äußern", "d": "Wörter fürs Schreiben", "route": SH("w9")},
        {"id": "f9c", "n": "Hörverstehen", "d": "Sätze hören und schreiben", "route": D("listen")},
        {"id": "f9d", "n": "Komplette Aufgabe", "d": "Interview schreiben, dann Check und Musterlösung", "exam": True, "route": {"kind": "write"}},
    ]},
]

def P(v, label, d, route):
    return {"v": v, "label": label, "d": d, "route": route}
PRACTICE = [
    {"label": "Grammatik", "items": [
        P("subj", "Subjonctif-Formen", "Verb + Person → Form", D("subj")),
        P("ind-subj", "Indicatif oder Subjonctif", "Entscheiden, dann tippen", D("ind-subj")),
        P("ft1", "Auslöser sortieren", "In die Gruppen ziehen", {"kind": "table", "tid": "ft1", "view": "learn"}),
        P("wunsch", "Wille oder Wunsch", "volonté, vœu, nécessité", D("wunsch")),
        P("fragen", "Fragen", "qu'est-ce qui/que, qui est-ce qui/que", D("fragen")),
        P("si", "Si-Sätze", "real und irreal", D("si")),
        P("verbes", "boire und se plaindre", "Alle Formen tippen", D("verbes")),
    ]},
    {"label": "Wörter", "items": [
        P("vocab", "Vokabeln", "fr ↔ de, auswählen oder schreiben", D("vocab")),
        P("paires", "Wortpaare", "Welches Verb gehört dazu?", D("paires")),
        P("came", "Ça me …", "Situation → Ausdruck", D("came")),
        P("mest", "me oder m'est?", "Die Falle", D("mest")),
        P("modevie", "Mode de vie", "qui, que oder où", D("modevie")),
    ]},
    {"label": "Hören und Schreiben", "items": [
        P("listen", "Hörverstehen", "Vorlesen lassen, schreiben", D("listen")),
        P("write", "Interview schreiben", "Mit Check und Musterlösung", {"kind": "write"}),
    ]},
]

VOC_WORDS = ["faire du bien", "intéress", "avantage", "inconvénient", "prêt", "éducat", "infirmi", "renseign", "qualité", "envoy", "rendez-vous", "forcément",
             "depuis que", "nettoy", "faire peur", "au contraire", "candidature", "physiquement", "prouv", "robot", "de plus en plus", "programm",
             "informatique", "spécialis", "sauv", "rat", "examen", "motivé", "début", "permet", "lune", "nombre",
             "décision", "équipe", "argent", "adapt", "stage", "solution", "jeux vidéo", "vies", "doué", "horaires"]

TRIG_RE = r"(veux|voudrais|prefere|aimerais|desire|souhaite|envie|accepte|refuse|permets|interdis|demande|propose|faut|necessaire|temps|content|contente|heureux|heureuse|triste|decu|decue|surpris|surprise|inquiet|inquiete|peur|enerve|bien|normal|important|possible|bete|dommage|genial|plait|chance|pour|sans|avant|jusqu'a ce)\s+qu(e\b|')"

WRITE = {
    "task": "Schreibe ein Interview: Du fragst eine Person nach ihrem Berufswunsch und ihrer Zukunft, sie antwortet. Benutze die Grammatik der Unité 2.",
    "hint": "Wahrscheinlich im Test: ein Interview mit aktueller Grammatik. Danach prüft die App deinen Text.",
    "checks": [
        {"label": "Fragen mit est-ce que (mindestens 2)", "re": r"est-ce qu", "flags": "g", "min": 2},
        {"label": "Mindestens 2 Subjonctif-Sätze (Auslöser + que)", "re": TRIG_RE, "flags": "g", "min": 2},
        {"label": "Mindestens 1 Si-Satz", "re": r"(^|[\s,.!?;:«(])(si |s'ils? )", "flags": "g", "min": 1},
        {"label": "Mindestens 2 Mal ça me …", "re": r"ca m(e |')", "flags": "g", "min": 2},
        {"label": "Kein ça m'est … (außer ça m'est égal)", "re": r"ca m'est (?!egal)", "flags": "g", "bad": True, "tip": "Schreib ça me rend, ça me donne. m'est nur bei ça m'est égal."},
        {"label": "Kein c'est vous qui soyez", "re": r"qui soye?z", "flags": "g", "bad": True, "tip": "c'est vous qui êtes (Indicatif)."},
    ],
    "vocabCheck": {"label": "Vokabeln aus der Liste (mindestens 3)", "words": VOC_WORDS, "min": 3},
    "modelTitle": "Musterlösung: Bausteine aus dem Material",
    "model": [
        "**Start:** Bonjour, merci d'être là !",
        "**Fragen:** Qu'est-ce que tu aimerais faire plus tard ? · Qu'est-ce qui te plaît dans ce métier ? · Qui est-ce qui t'a aidé ? · Est-ce que tu as déjà fait un stage ? · Qu'est-ce que tu ferais si tu gagnais beaucoup d'argent ?",
        "**Antworten:** Je voudrais que mon travail soit intéressant. · Quand je travaille en équipe, ça me rend heureux. · Je suis content que mes parents me fassent confiance. · J'ai peur de rater mon examen. · Si j'avais beaucoup d'argent, je voyagerais. · J'espère que je trouverai un stage.",
        "**Ende:** Merci pour l'interview, bonne chance !",
    ],
    "lang": "fr",
}

EXAM = {
    "id": "fr-u2", "store": "fr-u2-", "subject": "Französisch", "topic": "Unité 2 · À plus! 4", "date": "2026-12-11", "accent": "fr",
    "overview": OVERVIEW, "weak": WEAK, "path": PATH, "topics": TOPICS, "practice": PRACTICE, "modes": MODES, "tables": [t_ausl], "write": WRITE,
}
import sys
sys.path.insert(0, os.path.dirname(__file__))
import fr_de  # noqa: E402  deutsche Übersetzungen, bricht ab wenn eine fehlt

fr_de.apply(EXAM)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(EXAM, f, ensure_ascii=False, indent=1)
print("ok", sum(len(m.get("cards", [])) for m in MODES.values()), "Karten,", len(VOC), "Vokabeln")
