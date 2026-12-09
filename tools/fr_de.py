# Deutsche Übersetzungen für alle französischen Sätze und Begriffe der Unité 2.
# build_fr.py ruft apply(EXAM) auf. Fehlt eine Übersetzung, bricht der Build ab.
# Format im JSON: "français || deutsch", mehrere Paare mit " ¦ " getrennt (Anzeige: components/Tr.tsx).

SENT = {
    # Subjonctif oder Indicatif
    "Je veux que tout le monde soit au courant.": "Ich will, dass alle Bescheid wissen.",
    "Je suis sûr que vous êtes contents.": "Ich bin sicher, dass ihr zufrieden seid.",
    "Je suis content que vous puissiez y aller.": "Ich freue mich, dass ihr hinfahren könnt.",
    "Il faut que vous n'oubliiez rien.": "Ihr dürft nichts vergessen.",
    "Il est possible que vous emmeniez vos portables, mais il faut savoir que c'est vous qui êtes responsables.": "Es ist möglich, dass ihr eure Handys mitnehmt, aber ihr müsst wissen, dass ihr dafür verantwortlich seid.",
    "Il n'est pas nécessaire que tu contrôles ton portable.": "Es ist nicht nötig, dass du dein Handy kontrollierst.",
    "Il est normal que vous apportiez un cadeau, mais je crois que vous le savez déjà.": "Es ist normal, dass ihr ein Geschenk mitbringt, aber ich glaube, das wisst ihr schon.",
    "Il sera important que vous n'empêchiez pas vos correspondants de travailler parce qu'ils ne sont pas en vacances.": "Es wird wichtig sein, dass ihr eure Austauschpartner nicht vom Arbeiten abhaltet, weil sie keine Ferien haben.",
    "Vos familles attendent que vous respectiez les règles.": "Eure Familien erwarten, dass ihr die Regeln einhaltet.",
    "Je pense que j'ai tout dit.": "Ich denke, dass ich alles gesagt habe.",
    "Il faut que vous essayiez de parler français et je désire que vous fassiez des progrès.": "Ihr müsst versuchen, Französisch zu sprechen, und ich wünsche mir, dass ihr Fortschritte macht.",
    "J'aimerais que vous fassiez vos exercices.": "Ich hätte gern, dass ihr eure Übungen macht.",
    "C'est triste que je ne vienne pas, mais il est important que vous profitiez de l'échange.": "Es ist traurig, dass ich nicht mitkomme, aber es ist wichtig, dass ihr den Austausch nutzt.",
    "Je veux que tu viennes.": "Ich will, dass du kommst.",
    "Il faut que je parte.": "Ich muss gehen.",
    "J'ai peur qu'il soit malade.": "Ich habe Angst, dass er krank ist.",
    "C'est normal que tu sois là.": "Es ist normal, dass du da bist.",
    "Je pars avant qu'il vienne.": "Ich gehe, bevor er kommt.",
    "Je voudrais que mon travail soit intéressant.": "Ich möchte, dass meine Arbeit interessant ist.",
    "Je suis content que mes parents me fassent confiance.": "Ich bin froh, dass meine Eltern mir vertrauen.",
    "J'espère que je trouverai un stage.": "Ich hoffe, dass ich ein Praktikum finde.",
    "Il faut que je trouve du travail.": "Ich muss Arbeit finden.",
    "Je ne veux pas que ce soit pendant vos heures de travail.": "Ich will nicht, dass es während eurer Arbeitszeit ist.",
    "Je voudrais que tu apprennes un métier.": "Ich möchte, dass du einen Beruf lernst.",
    "Je pense qu'il est malade.": "Ich denke, dass er krank ist.",
    "Je crois que tu as raison.": "Ich glaube, dass du recht hast.",
    "Je suis sûr que tu peux le faire.": "Ich bin sicher, dass du das kannst.",
    "Je suis convaincu que c'est une bonne idée.": "Ich bin überzeugt, dass das eine gute Idee ist.",
    "Je trouve que tu as raison.": "Ich finde, dass du recht hast.",
    "Je trouve bien que tu fasses un stage.": "Ich finde es gut, dass du ein Praktikum machst.",
    "Je reste à la maison parce que je suis malade.": "Ich bleibe zu Hause, weil ich krank bin.",
    "Il est temps que nous partions.": "Es ist Zeit, dass wir gehen.",
    "Bien que tu aies le temps, tu restes à la maison.": "Obwohl du Zeit hast, bleibst du zu Hause.",
    "J'attends jusqu'à ce que tu finisses tes devoirs.": "Ich warte, bis du deine Hausaufgaben fertig hast.",
    "Je parle fort pour que tu m'entendes.": "Ich spreche laut, damit du mich hörst.",
    "C'est dommage que tu ne saches pas nager.": "Es ist schade, dass du nicht schwimmen kannst.",
    "Il faut que j'aille chez le médecin.": "Ich muss zum Arzt gehen.",
    "Je préfère que vous lisiez ce texte.": "Mir ist lieber, dass ihr diesen Text lest.",
    "Il est nécessaire que tu dormes assez.": "Es ist nötig, dass du genug schläfst.",
    "C'est génial que vous puissiez venir.": "Es ist super, dass ihr kommen könnt.",
    "Je suis triste que tu ne sois pas là.": "Ich bin traurig, dass du nicht da bist.",
    "Il faut que j'entende ce que tu dis.": "Ich muss hören, was du sagst.",
    "Il faut que vous essayiez de parler français.": "Ihr müsst versuchen, Französisch zu sprechen.",
    # Fragen
    "Qu'est-ce qui se passe ?": "Was passiert?",
    "Qui est-ce qui vient ?": "Wer kommt?",
    "Qu'est-ce que tu fais ?": "Was machst du?",
    "Qui est-ce que tu vois ?": "Wen siehst du?",
    "Qu'est-ce que tu aimerais faire plus tard ?": "Was würdest du später gern machen?",
    "Qu'est-ce qui te plaît dans ce métier ?": "Was gefällt dir an diesem Beruf?",
    "Qui est-ce qui t'a aidé ?": "Wer hat dir geholfen?",
    "Qu'est-ce que tu ferais si tu gagnais beaucoup d'argent ?": "Was würdest du machen, wenn du viel Geld verdienen würdest?",
    "Qu'est-ce qui t'intéresse ?": "Was interessiert dich?",
    "Qui est-ce que tu as rencontré ?": "Wen hast du getroffen?",
    "Qu'est-ce qui fait du bruit ?": "Was macht Lärm?",
    "Qu'est-ce que ton frère regarde ?": "Was schaut dein Bruder an?",
    "Qui est-ce qui a gagné le match ?": "Wer hat das Spiel gewonnen?",
    "Qui est-ce que vous invitez ?": "Wen ladet ihr ein?",
    "Qu'est-ce qui te fait peur ?": "Was macht dir Angst?",
    "Qu'est-ce que tu cherches ?": "Was suchst du?",
    "Que fais-tu ? ist die Kurzform von …": "Que fais-tu ? = Was machst du?",
    "Qui vient ? = Qui est-ce qui vient ?": "Wer kommt?",
    "Qui vois-tu ? = Qui est-ce que tu vois ?": "Wen siehst du?",
    "Que se passe ? Gibt es nicht. Richtig ist: Qu'est-ce qui se passe ?": "Was passiert?",
    "Qui est-ce qui vient ? (= Qui vient ?)": "Wer kommt?",
    "Qu'est-ce que tu fais ? (= Que fais-tu ?)": "Was machst du?",
    "Qui est-ce que tu vois ? (= Qui vois-tu ?)": "Wen siehst du?",
    "Est-ce que tu as déjà fait un stage ?": "Hast du schon mal ein Praktikum gemacht?",
    # Bedingungssätze
    "Si mes parents étaient d'accord, je partirais en vacances avec ma meilleure amie.": "Wenn meine Eltern einverstanden wären, würde ich mit meiner besten Freundin in den Urlaub fahren.",
    "Si Mehdi réussissait à faire un stage à la télé, ses parents seraient très fiers de lui.": "Wenn Mehdi ein Praktikum beim Fernsehen schaffen würde, wären seine Eltern sehr stolz auf ihn.",
    "Si Gina avait déjà 18 ans, elle irait vivre seule loin de la ville.": "Wenn Gina schon 18 wäre, würde sie allein weit weg von der Stadt leben.",
    "Si Adrian était plus doué pour la musique, il composerait des musiques de film.": "Wenn Adrian musikalischer wäre, würde er Filmmusik komponieren.",
    "Si Sophie faisait plus souvent ses devoirs de maths, elle aurait des meilleures notes dans cette matière.": "Wenn Sophie öfter ihre Mathe-Hausaufgaben machen würde, hätte sie bessere Noten in diesem Fach.",
    "Si nous pouvions rester plus longtemps en France, nous apprendrions le français plus vite.": "Wenn wir länger in Frankreich bleiben könnten, würden wir schneller Französisch lernen.",
    "Si j'avais le temps, je viendrais à ta fête.": "Wenn ich Zeit hätte, würde ich zu deiner Party kommen.",
    "Si j'ai le temps, je viendrai à ta fête.": "Wenn ich Zeit habe, komme ich zu deiner Party.",
    "Si j'avais beaucoup d'argent, je voyagerais.": "Wenn ich viel Geld hätte, würde ich reisen.",
    "Si mes parents sont d'accord, je partirai en vacances avec ma meilleure amie.": "Wenn meine Eltern einverstanden sind, fahre ich mit meiner besten Freundin in den Urlaub.",
    "Si Mehdi réussit à faire un stage à la télé, ses parents seront très fiers de lui.": "Wenn Mehdi ein Praktikum beim Fernsehen schafft, werden seine Eltern sehr stolz auf ihn sein.",
    "Si Adrian est plus doué pour la musique, il composera des musiques de film.": "Wenn Adrian musikalischer ist, wird er Filmmusik komponieren.",
    "Si Sophie fait plus souvent ses devoirs de maths, elle aura des meilleures notes dans cette matière.": "Wenn Sophie öfter ihre Mathe-Hausaufgaben macht, wird sie bessere Noten in diesem Fach haben.",
    "Si nous pouvons rester plus longtemps en France, nous apprendrons le français plus vite.": "Wenn wir länger in Frankreich bleiben können, werden wir schneller Französisch lernen.",
    # Quand …, ça me …
    "Quand quelqu'un est en retard, ça m'énerve.": "Wenn jemand zu spät ist, nervt mich das.",
    "Quand je regarde un film comique, ça me fait rire / rigoler / m'amuser.": "Wenn ich eine Komödie schaue, bringt mich das zum Lachen.",
    "Quand j'écoute de la musique, ça me fait du bien.": "Wenn ich Musik höre, tut mir das gut.",
    "Quand je regarde un film d'horreur, ça me fait peur.": "Wenn ich einen Horrorfilm schaue, macht mir das Angst.",
    "Quand mon chat est malade, ça me rend triste.": "Wenn meine Katze krank ist, macht mich das traurig.",
    "Quand mes voisins font du bruit la nuit, ça m'empêche de dormir / travailler.": "Wenn meine Nachbarn nachts Lärm machen, hält mich das vom Schlafen / Arbeiten ab.",
    "Quand je pense aux vacances, ça me fait rêver.": "Wenn ich an die Ferien denke, bringt mich das zum Träumen.",
    "Quand j'ai une bonne note, ça me rend fier/fière.": "Wenn ich eine gute Note habe, macht mich das stolz.",
    "Quand on parle de football, ça m'est égal.": "Wenn man über Fußball redet, ist mir das egal.",
    "Quand j'ai beaucoup d'examens, ça me stresse.": "Wenn ich viele Prüfungen habe, stresst mich das.",
    "Quand il fait beau, ça me met de bonne humeur.": "Wenn das Wetter schön ist, macht mir das gute Laune.",
    "Quand je lis un livre de philosophie, ça me fait réfléchir.": "Wenn ich ein Philosophiebuch lese, bringt mich das zum Nachdenken.",
    "Quand quelqu'un est injuste, ça me met en colère.": "Wenn jemand ungerecht ist, macht mich das wütend.",
    "Quand mon frère prend mes affaires, ça me rend fou/folle.": "Wenn mein Bruder meine Sachen nimmt, macht mich das verrückt.",
    "Quand je regarde un film triste, ça me donne envie de pleurer.": "Wenn ich einen traurigen Film schaue, möchte ich weinen.",
    "Quand on parle de politique, ça ne m'intéresse pas.": "Wenn man über Politik redet, interessiert mich das nicht.",
    "Quand je travaille en équipe, ça me rend heureux/heureuse.": "Wenn ich im Team arbeite, macht mich das glücklich.",
    "Quand je travaille en équipe, ça me rend heureux.": "Wenn ich im Team arbeite, macht mich das glücklich.",
    "Quand le train est en retard, ça me dérange.": "Wenn der Zug Verspätung hat, stört mich das.",
    # Mode de vie
    "habiter dans un village qui compte 1000 habitants": "in einem Dorf wohnen, das 1000 Einwohner hat",
    "habiter dans un village où je connais tout le monde": "in einem Dorf wohnen, wo ich alle kenne",
    "habiter dans un village où il n'y a rien": "in einem Dorf wohnen, wo es nichts gibt",
    "habiter dans un village où il n'y a pas de bruit": "in einem Dorf wohnen, wo es keinen Lärm gibt",
    "habiter dans le centre-ville qui compte 500 000 habitants": "in der Innenstadt wohnen, die 500 000 Einwohner hat",
    "habiter dans le centre-ville qui fait rêver": "in der Innenstadt wohnen, von der man träumt",
    "habiter dans le centre-ville où les gens sont stressés": "in der Innenstadt wohnen, wo die Leute gestresst sind",
    "habiter dans le centre-ville où la vie est chère": "in der Innenstadt wohnen, wo das Leben teuer ist",
    "habiter dans la banlieue où beaucoup de gens n'ont pas de travail": "in der Vorstadt wohnen, wo viele Leute keine Arbeit haben",
    "habiter dans la banlieue où les habitants s'entendent bien": "in der Vorstadt wohnen, wo sich die Bewohner gut verstehen",
    "dans un quartier où il y a des cafés et des magasins": "in einem Viertel, wo es Cafés und Geschäfte gibt",
    "dans un quartier où on peut sortir le soir": "in einem Viertel, wo man abends ausgehen kann",
    "dans un quartier qui a une bonne réputation": "in einem Viertel, das einen guten Ruf hat",
    "dans un quartier qui me plaît beaucoup": "in einem Viertel, das mir sehr gefällt",
    "dans un immeuble qui est moderne": "in einem Wohnhaus, das modern ist",
    "dans un appartement qui est grand": "in einer Wohnung, die groß ist",
    "dans un appartement d'où on a une belle vue": "in einer Wohnung, von der aus man eine schöne Aussicht hat",
    "vivre dans une région où il fait froid en hiver": "in einer Gegend leben, wo es im Winter kalt ist",
    "vivre sur une île qui se trouve au bord de la mer": "auf einer Insel leben, die am Meer liegt",
    "vivre sur une île qui est loin de tout": "auf einer Insel leben, die weit weg von allem ist",
    "vivre sur une île où tout dépend du temps": "auf einer Insel leben, wo alles vom Wetter abhängt",
    "C'est une ville que j'aime beaucoup.": "Das ist eine Stadt, die ich sehr mag.",
    "C'est un quartier que mes amis connaissent bien.": "Das ist ein Viertel, das meine Freunde gut kennen.",
    "C'est la maison que mes parents ont achetée.": "Das ist das Haus, das meine Eltern gekauft haben.",
    # Interview
    "J'ai peur de rater mon examen.": "Ich habe Angst, durch meine Prüfung zu fallen.",
    "Bonjour, merci d'être là !": "Hallo, danke, dass du da bist!",
    "Merci pour l'interview, bonne chance !": "Danke für das Interview, viel Glück!",
    # Verben: boire, se plaindre
    "je bois, tu bois, il boit, nous buvons, vous buvez, ils boivent": "ich trinke, du trinkst, er trinkt, wir trinken, ihr trinkt, sie trinken",
    "je buvais": "ich trank",
    "je boirai": "ich werde trinken",
    "je boirais": "ich würde trinken",
    "que je boive, que nous buvions": "dass ich trinke, dass wir trinken",
    "j'ai bu": "ich habe getrunken",
    "bois, buvons, buvez": "trink!, lasst uns trinken!, trinkt!",
    "je me plains, tu te plains, il se plaint, nous nous plaignons, vous vous plaignez, ils se plaignent": "ich beschwere mich, du beschwerst dich, er beschwert sich, wir beschweren uns, ihr beschwert euch, sie beschweren sich",
    "je me plaignais": "ich beschwerte mich",
    "que je me plaigne": "dass ich mich beschwere",
    "je me plaindrais": "ich würde mich beschweren",
    "je me suis plaint(e)": "ich habe mich beschwert",
    # Zeitformen
    "présent": "Präsens (Gegenwart)",
    "imparfait": "Imperfekt (Vergangenheit)",
    "futur": "Futur (Zukunft)",
    "conditionnel": "Konditional (würde-Form)",
    "passé composé": "Perfekt",
    "impératif": "Imperativ (Befehlsform)",
    "présent / futur simple": "Präsens / Futur",
    # Mode de vie (Lernzettel)
    "habiter à la campagne": "auf dem Land wohnen",
    "habiter dans le centre-ville": "in der Innenstadt wohnen",
    "habiter dans la banlieue": "in der Vorstadt wohnen",
    "dans un quartier": "in einem Viertel",
    "dans un immeuble": "in einem Wohnhaus",
    "dans un appartement": "in einer Wohnung",
    "vivre à la montagne": "in den Bergen leben",
    "vivre sur une île": "auf einer Insel leben",
    "dans un village qui compte 1000 habitants": "in einem Dorf mit 1000 Einwohnern",
    "où je connais tout le monde": "wo ich alle kenne",
    "où il n'y a rien": "wo es nichts gibt",
    "où il n'y a pas de bruit": "wo es keinen Lärm gibt",
    "près de la nature": "nah an der Natur",
    "à côté d'une forêt": "neben einem Wald",
    "dans une ferme avec des animaux": "auf einem Bauernhof mit Tieren",
    "dans une maison avec un jardin": "in einem Haus mit Garten",
    "où je dépends des transports en commun": "wo ich auf Bus und Bahn angewiesen bin",
    "qui compte 500 000 habitants": "die 500 000 Einwohner hat",
    "qui fait rêver": "von der man träumt",
    "où les gens sont stressés": "wo die Leute gestresst sind",
    "où la vie est chère": "wo das Leben teuer ist",
    "où il y a plein d'activités pour les jeunes": "wo es viel für Jugendliche zu tun gibt",
    "où beaucoup de gens n'ont pas de travail": "wo viele Leute keine Arbeit haben",
    "où les gens ont des cultures différentes": "wo Leute aus verschiedenen Kulturen leben",
    "où les habitants s'entendent bien/mal": "wo sich die Bewohner gut/schlecht verstehen",
    "où il y a des cafés et des magasins": "wo es Cafés und Geschäfte gibt",
    "où on peut sortir le soir": "wo man abends ausgehen kann",
    "où l'ambiance est sympa": "wo die Stimmung nett ist",
    "où il y a beaucoup/peu de voitures": "wo es viele/wenige Autos gibt",
    "qui a une bonne/mauvaise réputation": "das einen guten/schlechten Ruf hat",
    "qui me plaît beaucoup": "das mir sehr gefällt",
    "au 1er étage": "im 1. Stock",
    "qui est moderne/vieux": "das modern/alt ist",
    "qui est grand/petit": "die groß/klein ist",
    "d'où on a une belle vue": "von der aus man eine schöne Aussicht hat",
    "dans une région où il y a beaucoup de neige / où il fait froid en hiver": "in einer Gegend, wo viel Schnee liegt / wo es im Winter kalt ist",
    "qui se trouve au bord de la mer / au milieu de l'océan": "die am Meer / mitten im Ozean liegt",
    "qui est loin de tout": "die weit weg von allem ist",
    "où tout dépend du temps": "wo alles vom Wetter abhängt",
    # Wortpaare (Lernzettel)
    "prendre des décisions": "Entscheidungen treffen",
    "travailler en équipe": "im Team arbeiten",
    "gagner beaucoup d'argent": "viel Geld verdienen",
    "s'adapter à de nouvelles situations": "sich an neue Situationen anpassen",
    "faire un stage": "ein Praktikum machen",
    "poser sa candidature": "sich bewerben",
    "trouver une solution": "eine Lösung finden",
    "rater un examen": "durch eine Prüfung fallen",
    "programmer des jeux vidéo": "Videospiele programmieren",
    "sauver des vies": "Leben retten",
    "être doué(e) pour un métier": "für einen Beruf begabt sein",
    "avoir des horaires flexibles": "flexible Arbeitszeiten haben",
    # Meinung äußern
    "À mon avis / Selon moi / Je pense que + indicatif / Je ne pense pas que + subjonctif / Il est important que + subjonctif": "Meiner Meinung nach / Meiner Ansicht nach / Ich denke, dass … / Ich denke nicht, dass … / Es ist wichtig, dass …",
    "D'abord / Ensuite / De plus / Par exemple": "Zuerst / Dann / Außerdem / Zum Beispiel",
    "parce que / car": "weil / denn",
    "donc / c'est pourquoi": "also / deshalb",
    "Cependant / Pourtant": "Jedoch / Trotzdem",
    "En conclusion / Pour conclure": "Zum Schluss / Abschließend",
    "Il faudrait que + subjonctif / On pourrait + infinitif": "Man müsste … / Man könnte …",
    # Sammel-Auslöser (Lernzettel)
    "je suis content(e)/heureux(-se)/triste/déçu(e)/surpris(e)/inquiet(-iète) que": "ich bin froh/glücklich/traurig/enttäuscht/überrascht/besorgt, dass",
    "c'est bien/normal/important/possible/bête/dommage/génial que": "es ist gut/normal/wichtig/möglich/blöd/schade/super, dass",
}

# Kurze Begriffe: Antwort-Optionen, Tabellen-Begriffe, Ausdrücke
GLOSS = {
    "je veux que": "ich will, dass",
    "je voudrais que": "ich möchte, dass",
    "je préfère que": "mir ist lieber, dass",
    "j'aimerais que": "ich hätte gern, dass",
    "désirer que": "wünschen, dass",
    "souhaiter que": "wünschen, dass",
    "avoir envie que": "wollen, dass",
    "accepter que": "akzeptieren, dass",
    "refuser que": "ablehnen, dass",
    "permettre que": "erlauben, dass",
    "interdire que": "verbieten, dass",
    "demander que": "verlangen, dass",
    "proposer que": "vorschlagen, dass",
    "il faut que": "es ist nötig, dass (man muss)",
    "il est nécessaire que": "es ist notwendig, dass",
    "il est temps que": "es ist Zeit, dass",
    "je suis content(e) que": "ich bin froh, dass",
    "je suis heureux(-se) que": "ich bin glücklich, dass",
    "je suis triste que": "ich bin traurig, dass",
    "je suis déçu(e) que": "ich bin enttäuscht, dass",
    "je suis surpris(e) que": "ich bin überrascht, dass",
    "je suis inquiet(-iète) que": "ich mache mir Sorgen, dass",
    "j'ai peur que": "ich habe Angst, dass",
    "ça m'énerve que": "es nervt mich, dass",
    "c'est bien que": "es ist gut, dass",
    "c'est normal que": "es ist normal, dass",
    "c'est important que": "es ist wichtig, dass",
    "c'est possible que": "es ist möglich, dass",
    "c'est bête que": "es ist blöd, dass",
    "c'est dommage que": "es ist schade, dass",
    "c'est génial que": "es ist super, dass",
    "je trouve bien que": "ich finde es gut, dass",
    "ça me plaît que": "es gefällt mir, dass",
    "c'est une chance que": "es ist ein Glück, dass",
    "pour que": "damit",
    "bien que": "obwohl",
    "sans que": "ohne dass",
    "avant que": "bevor",
    "jusqu'à ce que": "bis",
    "je pense que": "ich denke, dass",
    "je crois que": "ich glaube, dass",
    "je suis sûr(e) que": "ich bin sicher, dass",
    "je suis convaincu(e) que": "ich bin überzeugt, dass",
    "je trouve que (ohne Adjektiv)": "ich finde, dass",
    "j'espère que": "ich hoffe, dass",
    "parce que": "weil",
    "il faut savoir que": "man muss wissen, dass",
    "Qu'est-ce qui": "was (+ Verb)",
    "Qu'est-ce que": "was (+ Subjekt)",
    "Qui est-ce qui": "wer (+ Verb)",
    "Qui est-ce que": "wen (+ Subjekt)",
    "volonté": "Wille",
    "vœu": "Wunsch",
    "nécessité": "Notwendigkeit",
    "qui": "der/die/das (+ Verb)",
    "que": "den/die/das (+ Subjekt)",
    "où": "wo",
    "ça me fait rire / rigoler / m'amuser": "das bringt mich zum Lachen",
    "ça me fait rêver": "das bringt mich zum Träumen",
    "ça me fait du bien": "das tut mir gut",
    "ça me rend heureux/heureuse": "das macht mich glücklich",
    "ça me rend fier/fière": "das macht mich stolz",
    "ça me met de bonne humeur": "das macht mir gute Laune",
    "ça me donne envie de rire": "da möchte ich lachen",
    "ça m'est égal": "das ist mir egal",
    "ça ne m'intéresse pas": "das interessiert mich nicht",
    "ça me fait réfléchir": "das bringt mich zum Nachdenken",
    "ça me surprend": "das überrascht mich",
    "ça me rend triste": "das macht mich traurig",
    "ça me rend malade": "das macht mich krank",
    "ça me donne envie de pleurer": "da möchte ich weinen",
    "ça m'énerve": "das nervt mich",
    "ça me dérange": "das stört mich",
    "ça me stresse": "das stresst mich",
    "ça me met en colère": "das macht mich wütend",
    "ça me met de mauvaise humeur": "das macht mir schlechte Laune",
    "ça me rend fou/folle": "das macht mich verrückt",
    "ça me rend agressif/agressive": "das macht mich aggressiv",
    "ça me donne envie de crier / râler": "da möchte ich schreien / meckern",
    "ça m'empêche de dormir / travailler": "das hält mich vom Schlafen / Arbeiten ab",
    "ça me fait peur": "das macht mir Angst",
}

# Bewusst ohne Übersetzung: Grammatik-Antworten und absichtlich falsche Optionen
NO_GLOSS = {"Indicatif", "Subjonctif", "me", "m'", "m'est"}

# Übersetzung erst nach der Antwort, weil sie sonst die Lösung verrät
AFTER = {"wunsch", "fragen", "came", "mest", "modevie", "listen"}
CARD_MODES = {"ind-subj", "wunsch", "fragen", "si", "came", "mest", "modevie", "listen"}

# Deutsche Zellen und Listen in Lernzettel-Themen, die schon übersetzt sind
DONE_TOPICS = {"w2", "w8"}  # w2: Verben mit Bedeutung, w8: Vokabeltabelle (Wortpaar-Liste wird geprüft)
GERMAN_CELLS = {"Wille", "Notwendigkeit", "Gefühl", "Beurteilung", "Konjunktionen", "gut", "neutral", "traurig", "wütend", "Angst",
                "real", "irreal", "+ Verb (Subjekt)", "+ Subjekt (Objekt)", "subjonctif"}


def _look(s):
    for k in (s, s + ".", s.rstrip(".")):
        if k in SENT:
            return SENT[k]
        if k in GLOSS:
            return GLOSS[k]
    return None


def _cell(s, missing, where):
    """Zelle mit Übersetzung; Sammelzellen (· oder ,) werden Begriff für Begriff übersetzt."""
    de = _look(s)
    if de:
        return f"{s} || {de}"
    for sep in (" · ", ", "):
        parts = s.split(sep)
        if len(parts) > 1 and all(_look(p) for p in parts):
            return " ¦ ".join(f"{p} || {_look(p)}" for p in parts)
    missing.append(f"{where}: {s}")
    return s


def _fill(c):
    if c.get("say"):
        return c["say"]
    q = c["q"]
    ans = [t["ans"] for t in c.get("type") or []] or ([c["choose"]["ans"]] if c.get("choose") else [])
    for a in ans:
        q = q.replace("___", a, 1)
    return q


def apply(exam):
    missing = []
    # Übungskarten
    for m, mode in exam["modes"].items():
        if m not in CARD_MODES:
            continue
        for c in mode.get("cards", []):
            de = _look(_fill(c))
            if not de:
                missing.append(f"Karte {m}/{c['id']}: {_fill(c)}")
                continue
            c["de"] = de
            if m in AFTER:
                c["deAfter"] = True
            # Optionen (Hören hat deutsche Antworten)
            if c.get("choose") and m != "listen":
                for o in c["choose"]["options"] + c.get("pool", []):
                    if o not in GLOSS and o not in NO_GLOSS and "m'est " not in o:
                        missing.append(f"Option {m}: {o}")
    # Tabelle Auslöser
    for it in exam["tables"][0]["items"]:
        if it[0] not in GLOSS:
            missing.append(f"Tabelle: {it[0]}")
    exam["gloss"] = GLOSS
    # Lernzettel
    for t in exam["topics"]:
        for b in t["sheet"]:
            if "rows" in b and t["id"] not in DONE_TOPICS:
                b["rows"] = [[c if c in GERMAN_CELLS else _cell(c, missing, t["id"]) for c in r] for r in b["rows"]]
            if "list" in b and (t["id"] not in DONE_TOPICS or t["id"] == "w8"):
                b["list"] = [_cell(x, missing, t["id"]) for x in b["list"]]
    # Interview-Musterlösung
    w = exam["write"]
    model = []
    for p in w["model"]:
        head, rest = p.split("** ", 1)
        model.append(head + "** " + _cell(rest, missing, "Musterlösung"))
    w["model"] = model
    # Notiz Interview-Start/-Ende
    for t in exam["topics"]:
        for b in t["sheet"]:
            if b.get("note", "").startswith("Start: Bonjour"):
                b["note"] = "Start: Bonjour, merci d'être là ! || Hallo, danke, dass du da bist! ¦ Ende: Merci pour l'interview, bonne chance ! || Danke für das Interview, viel Glück!"
    if missing:
        raise SystemExit("Übersetzung fehlt:\n  " + "\n  ".join(missing))
