# Regeln für lange Videos (16:9), ab 22.12.2026

Der Nutzer will, dass die langen Videos die neuen Kriterien der Session "Alltag Klar Youtube" (Shorts) nutzen.
Übernommen am 22.12.2026 aus deren Nachricht, angepasst an 16:9. Dateien dazu liegen nur auf dem PC des Nutzers
(projects/alltag-shorts/src/episodes/klassik).

## Einstieg
- Der erste Satz ist eine Aussage mit Datum, Pflicht oder Folge, keine Frage. Grund laut Shorts-Session: Aussagen
  mit Datum 39 bis 43 % aktive Aufrufe, die meisten anderen 10 bis 30 % (kleine Stichprobe, nur ein Hinweis).
- Das erste Bild zeigt sofort Motiv und große Wörter in Bewegung. In den ersten 3 Sekunden kommt ein neues Bild
  oder ein neuer Text.

## Bild
- Jeder Satz hat ein eigenes animiertes Bild. Keine Strecken nur mit Text, keine leeren Momente am Szenenanfang.
  Das gilt auch für Kapitelkarten.
- Zoom auf das gesprochene Schlüsselwort.
- Hintergrund nach Erzählung: Navy #0e2750 normal, #5c1a2b Gefahr, #0d4a4c Lösung. Auf Rot die zweite Zeile gelb.
  Akzente: Gelb #f2c94c, Türkis #66d2bf, Rot #e5484d, Hell #8a9bbd. Schrift Fira Sans 700/900.
- Eine Zahl steht nur einmal im Bild (Text oder Zeichnung).
- Stil "Klassik" (flache Zeichnungen). 3D-Szenen erst, wenn der Nutzer sie freigibt.

## Text und Quellen
- A2 bis B1, kurze Sätze, du. Rechtliches nur nach geöffneter Quelle, sonst "meist", "oft", "kann".
- Quellen mit Abrufdatum in der Beschreibung, Hinweis "keine Beratung im Einzelfall", 3 Hashtags, copy_lint sauber.

## Ton
- Stimme Lena (assets/voice-design-ref.wav). Aussagen fallen am Satzende.
- Stimmung mit tools/tone.py, Lautheit pro Satz über RMS, Endmix -14 LUFS.
- Keine kleinen Effekte am Satzanfang (vom Nutzer als Tick gehört). Die Shorts nutzen dort Effekte: gilt hier nicht.

## Schluss
- Das nächste Thema nennen und damit einen Grund zum Abonnieren geben.
- Die letzten 20 Sekunden rechts frei für den Endbildschirm.
- Bis 31.12.2026 ein Gruß zu den Feiertagen. Wortlaut ab 27.12. noch vom Nutzer zu bestätigen.

## Nur für Shorts
Länge um 25 s, 70 bis 80 Wörter, Überraschung bei Sekunde 5, Safe Zones, Cover 9:16.

## Umsetzung in 16:9 (seit dem Führerschein-Video)
- Beats kennen `bg` (normal, danger, solution), `on` (startet auf einem gesprochenen Wort) und `key` (Wort springt
  gelb beim Sprechen, Zoom im selben Moment). Wortzeiten: `was-aendert-sich-2027/tools/words.py`.
- Zeichnungen liegen auf einer hellen Tafel, damit die dunklen Umrisse auf Navy, Bordeaux und Petrol lesbar bleiben.
- Farbe nur in zusammenhängenden Strecken wechseln, nicht bei jedem Satz.

## Neuer Bildstil: Fotos statt Zeichnungen (ab 24.12.2026)
Von der Session "Alltag Klar Youtube" übernommen, ersetzt den Stil "Klassik". Gründe des Nutzers laut dieser Session:
Zeichnungen wirken zu kindlich, 79 % des Publikums sind 55 oder älter.
- Hauptperson ist immer Lena (etwa 45, blond, blaue Augen, schmale dunkle Brille, rostroter Pullover). Nebenfigur:
  Vermieter (etwa 62, grauer Schnurrbart, dunkelgrüne Jacke).
- Niemand hält Zettel oder Schilder mit Text. Alles Wichtige steht auf einer einzigen Karte oben links.
- Karte und Untertitel zeigen nie zugleich denselben Satz oder dieselbe Zahl.
- Hände, Arme und Gesicht in jedem Bild prüfen. Beim Upload "KI-Inhalt" kennzeichnen.
- 16:9: links Karte und Untertitel, rechts der hochkante Clip (800 x 1080). Am Schluss steht Lena links, damit rechts
  Platz für den Endbildschirm bleibt. Umsetzung: `videos/nebenkosten-2027/remotion/src/NkFoto.tsx` und `clips.ts`.

## Film-Stil (vom Nutzer am 24.12.2026 gewählt, ersetzt die Karten-Fassung)
- Eine Geschichte mit Lena als Ich-Erzählerin und eigenen Stimmen für die anderen Figuren. Vollbild, keine Karten,
  keine Leiste (der Nutzer: "wie eine Nachrichtensendung"). Nur ein Untertitel, Farbe je nach Sprecher.
- Einstieg mit Behauptung, dann Titelbild "Alltag Klar". Jede Szene endet mit einem Satz, der neugierig macht. Schluss
  mit Zusammenfassung, nächstem Thema, Abo und Frage, rechts frei für den Endbildschirm.
- **Anschluss prüfen:** Ein Gespräch bleibt an einem Ort. Wer antwortet, ist dort zu sehen, wo die Szene spielt.
  Fehler vom Nutzer gefunden: Gespräch im Treppenhaus, aber Lena antwortete aus der Küche. Nur beim Telefonieren sind
  zwei Orte richtig.
- Figuren bleiben gleich: Lena, Nachbar (weißes Haar, grauer Schal), Vermieter (Schnurrbart), Beraterin (grüne Jacke).
- Unschärfe für den Hintergrund vorher mit ffmpeg rechnen, sonst dauert der Render fünfmal so lang.
- **Mimik passend zum Anlass** (Nutzer, 24.12.2026): kein Entsetzen wegen einer Rechnung, kein schallendes Lachen im
  Gespräch. Ruhige Stellen der Clips nehmen, neue Clips mit "calm, everyday expression" bestellen.
- Beraterin: etwa 40, nicht im Rentenalter. Häuser gepflegt, nicht verfallen.
- **Blickrichtung** (Nutzer, 24.12.2026): Im Gespräch schauen sich die Figuren an. Eine steht links und schaut nach
  rechts, die andere rechts und schaut nach links, sonst Clip spiegeln. Stellen mit gesenktem Blick nicht nehmen.
- **Keine Zeitlupe:** Clips laufen in normalem Tempo. Ist der Satz länger als der Clip, kommen mehr Einstellungen, auch
  der Zuhörer. Vor jedem Render `videos/nebenkosten-2027/tempo_pruefen.py` laufen lassen (Ergebnis 0).
- **Gespräche mit passenden Lippen** (Nutzer, 24.12.2026: "aynı ağız hareketi, konuşma gerçekçi olmuyor"): Wer im Bild
  spricht, bekommt einen eigenen Clip pro Satz (SoulX, `tools/soulx.py`, Standbild plus Ton). Derselbe Clip höchstens
  zweimal im Film und nie zweimal im selben Gespräch. Handlungen (Briefkasten öffnen) nur einmal zeigen.
- Lippensynchrone Clips (SoulX): Das Ausgangsbild hat einen geschlossenen Mund, und die Augen schauen in dieselbe Richtung wie der Kopf. Sonst wandert der Blick beim Sprechen in die Kopfrichtung.
- Schuss und Gegenschuss: Zwei Leute, die sich gegenüberstehen, haben nie denselben Hintergrund. Der Nachbar steht vor der Treppe, Lena vor den Briefkästen. Die Beraterin sitzt vor dem Fenster, Lena vor dem Regal. Das gilt schon bei der Bestellung neuer Clips. Rettung ohne Kosten: Figur freistellen (gegenschuss_figur.py), Raum aus einem anderen Clip leeren (gegenschuss_raum.py), zusammensetzen.
- **Vorschau zuerst** (Nutzer, 25.12.2026): Vor bezahlten Stimmen und Lippen eine Vorschau mit kostenlosen Computerstimmen zeigen (Piper, `videos/strom-2027/vorschau_stimmen.py`), nur als Platzhalter.
- **Kosten** (Nutzer, 25.12.2026: "Her zaman ücretsiz yönteme yönlen"): Immer zuerst den kostenlosen Weg nehmen: vorhandene Clips und Stimmen, Bilder vom Nutzer aus Gemini, Kamerafahrt mit ffmpeg oder Remotion. Bezahlt wird nur, was anders nicht geht, in einem Durchgang, eine Bildgröße, mit vorher genannter Obergrenze.
- **Prompts für Gemini** (Nutzer, 25.12.2026): Gleich als Video-Prompt liefern, nicht erst Bild und später Bewegung. Jeder Prompt enthält schon: 16:9, 5 bis 8 Sekunden, "very small natural movements, calm face, mouth closed, camera still, no sound". Für Sprechszenen zusätzlich ein Standbild, das für die Lippen gebraucht wird.

## Kanalregeln aus der Shorts-Session (25.12.2026)
Der Nutzer ließ sie über die Session "Alltag Klar Youtube" schicken. Quelle: acht Videos von Onur Güler, eins von Erkan
Kolcu. Erfahrungen von YouTubern, keine Regeln von YouTube. Eigene Messwerte und die Regeln oben gehen vor.
- **Thema:** Alltag in Deutschland, Rechte, Geld, Fristen. Viele Ideen sammeln, nur die besten umsetzen. Beleg suchen, dass
  Ähnliches schon lief; Nachbarthemen ansehen, nie Text oder Bild übernehmen. Vier Fragen: Was gewinnt der Zuschauer, ist es
  erreichbar, wie schnell, wie leicht? Die erste und mindestens eine weitere müssen stark sein. Kein Thema für wenige. Fällt
  in einer Minute kein guter Titel mit Titelbild ein, fliegt es raus.
- **Stil:** Lena-Geschichten mindestens 15 Videos lang gleich lassen. Läuft ein Thema gut, sofort ein Folgevideo.
- **Einstieg:** Handlung in Sekunde 1, keine Begrüßung. In den ersten 10 bis 15 s ein Teaser: stärkster Moment oder Frage,
  aus Szenen des Films, ohne die Antwort zu verraten.
- **Schnitt:** Kein Bild länger als 5 bis 10 s. Erst der Ort, dann nah. Jeder Satz hat ein eigenes Bild. Nichts strecken.
  Untertitel immer im Bild.
- **Austausch:** eine echte, leichte Frage pro Video, Fakten müssen stimmen. Keine absichtlichen Fehler für Kommentare.
- **Veröffentlichung:** nicht löschen und neu hochladen (außer bei falscher Rechtsinfo), abgelaufene Infos verbergen. Titel,
  Beschreibung und Tags nie leer. Short und langes Video zum selben Thema mit "Ähnliches Video" verbinden. Keine fremden
  Logos, Wasserzeichen oder Videos.
- **Versprechen:** Der Titel muss rechtlich stimmen, kein "sicher" oder "garantiert". Bei schwachen Zahlen zuerst Einstieg,
  Thema und Schnitt prüfen, Titel und Titelbild sind genauso wichtig.
- **Short und langes Video** (Nutzer, 25.12.2026): Steht ein langes Video zum Thema im Plan, verlinkt der Short genau darauf. Thema und Termin jedes langen Videos deshalb früh an die Shorts-Session melden.
- **Gemini im Gratis-Tarif** (Nutzer, 25.12.2026): Statt Video kommt ein GIF (640x360, 10 Bilder pro Sekunde, 3 Sekunden). Also
  vor allem Bilder bestellen (1344x756, scharf) und ein GIF nur, wenn eine Handlung zählt. GIFs kostenlos aufbereiten:
  `videos/strom-2027/gif_vergroessern.py`, dann Zwischenbilder mit ffmpeg.
- **Deutsche Technik** (25.12.2026): Zähler, Briefkästen, Steckdosen und Straßen müssen nach Deutschland aussehen. Gemini zeigt sonst
  amerikanische Stromzähler (runde Glasglocke, graue Kästen).
- **Gleicher Ort, gleiche Dinge** (Nutzer, 25.12.2026): Keller, Küche und Büro sehen in allen Einstellungen gleich aus. Vor der Vorschau
  alle Bilder eines Ortes nebeneinander legen und Türen, Möbel und Licht vergleichen. Beim Bestellen in Gemini das erste Bild des
  Ortes als Vorlage mitgeben. Fehlt etwas, kostenlos einsetzen (`videos/strom-2027/ort_angleichen.py`).

## Titel-Prüfung (9 Fragen, Video von @leyungman, vom Nutzer am 26.12.2026 geschickt)
Erfahrungswerte eines YouTubers, keine offizielle Regel.
1. Unter 55 Zeichen? 2. Aktiv formuliert? 3. Ein Wort, das neugierig macht? (Bei uns nie "verboten" oder "illegal", wenn es rechtlich
nicht stimmt.) 4. Entsteht im Kopf eine Frage? 5. Versteht es ein Kind mit zehn Jahren? 6. Lief ein ähnlicher Titel schon gut?
7. Mehrere Titel gegeneinander testen. 8. Passt er zum Titelbild, ohne es zu wiederholen? 9. Oma-Test: Versteht ein älterer Mensch,
worum es geht?

## Skill "antialgorithm" (vom Nutzer gewünscht, 26.12.2026)
Liegt in `.claude/skills/antialgorithm`. Einsatz nur für offene Ideen: Themenwinkel, Titel, Text und Motiv auf dem Titelbild,
Einstieg einer Geschichte. Unsere Regeln gehen vor: Figuren, Blau mit Gelb und Rot, Film-Stil, einfache Sprache und geprüfte Fakten
bleiben gleich, damit man den Kanal erkennt. Nie für Rechtsinfos, Zahlen oder Quellen.
- **Publikum** (Ask Studio, 26.12.2026): rund 78 % der Aufrufe ab 55 Jahren (55 bis 64: 38,9 %, ab 65: 39,5 %). Nur eine Handlung im Teaser, Quellen als Schrift im Bild statt gesprochen.
- **Lippen in Pausen** (Nutzer, 26.12.2026): Nach jedem Lippen-Paket messen, ob der Mund in Sprechpausen offen bleibt, und mit
  `videos/lippen_pausen.py` kostenlos schließen. Unter Erzählstimme nur Clips, in denen sich der Mund nicht bewegt (`klick` nie).
- **Schluss** (Nutzer, 26.12.2026): Kein unscharfes zweites Gesicht hinter Lena. Rechts nur ein leerer, unscharfer Raum. Ratschläge im Schluss
  mit Bildern der Sache zeigen (Vertrag, Zähler).
- **Handlung passt zum Satz** (Nutzer, 26.12.2026): Wer "ich lese meinen Vertrag" sagt, schaut auf Papier und nicht aufs Handy.
- **Gegenschuss auf den Zuhörer** (26.12.2026): Lippen nur zeigen, wo sie wirklich passen. Bei schiefem Mund das Gesicht der zuhörenden
  Person zeigen (`GANZ=1 lippen_pausen.py` macht aus einem Sprechclip einen Zuhörer), nie die sprechende Person mit geschlossenem Mund.
- **Geste passt zum Satz** (Nutzer, 26.12.2026): Bei "Schreib es in die Kommentare" tippt Lena am Handy, kein Finger in die Luft.
- Lippenclips nur, wenn sie wirklich sauber sind. Im Zweifel die Person zeigen, die zuhört. Die Endlaute der ersten Sätze (nicht, nichts) nachmessen, die Stimme verschluckt sie manchmal (Nutzer, 27.12.2026).
- Im Gespräch: Wenn Lena spricht, nie den Mann zeigen (Nutzer, 27.12.2026). Stattdessen einen passenden Gegenstand oder sie selbst mit sauberen Lippen.
- Kein Bild öfter als drei- bis viermal in einem Film. Gesicht passend zum Satz: kein Lächeln beim Lesen, keine Sorge bei neutralen Regeln (Nutzer, 27.12.2026).
- Stockbilder mit lesbarer Schrift vorher groß ansehen. Nur deutsche Schrift oder gar keine (px_stift_06 zeigt einen portugiesischen Bankbeleg, nicht mehr verwenden).
- Fester Ablauf für jedes Skript (Nutzer, 27.12.2026: „bundan sonra hep böyle çalışalım, her zaman Ask Studio'ya soralım“): 1. Skript mit türkischer Übersetzung zeigen. 2. Ohne Nachfrage einen fertigen Prompt für Ask Studio mitgeben. 3. Antwort gegen die Quellen prüfen, nur Richtiges übernehmen, Abweichungen begründen. 4. Neue Fassung noch einmal als Endkontrolle an Ask Studio. 5. Erst danach die Freigabe des Nutzers einholen und Kosten nennen. Gilt auch für Titel und Titelbildtext.
- Auch die Themenwahl geht vorher an Ask Studio (Nutzer, 27.12.2026): einmal im Monat den aktuellen Plan mit Prompt prüfen lassen. Suchbelege und Fristen prüfe ich selbst, der Nutzer entscheidet.
- Lenas Mutter: Stimme `assets/voice-mutter-ref.wav` (gewählt 27.12.2026). Bei neuen Stimmen Tonhöhe messen: Unter etwa 180 Hz klingt eine Frau wie ein Mann (Stimme 3, 152 Hz, vom Nutzer abgelehnt).
- Ask Studio bei jedem Schritt (Nutzer, 27.12.2026: „her şeyi Ask Studio'ya soracağım“): Thema, Geschichte, Skript, Titel und Titelbildtext, nach der Veröffentlichung die Zahlen. Den Prompt immer ungefragt mitliefern, ein Schritt je Prompt. Gesetze, Fristen und Beträge entscheidet nie Ask Studio, sondern die offizielle Quelle.
- Stimmen gesichert: `assets/voice-nachbar-ref.wav` und `assets/voice-vermieter-ref.wav` (künstlich, wie in Nebenkosten und Strom; Referenztexte in nebenkosten-2027/film_tts.py).
- Ein Prompt für alles (Nutzer, 27.12.2026): Jeder Skript-Prompt für Ask Studio enthält immer zusammen Titelauswahl, Titelbild mit Textauswahl und das ganze Skript. Nie getrennt. Danach dieselbe Kombination noch einmal als Endkontrolle.
- Ask Studio schneidet lange Prompts am Ende ab (27.12.2026). Deshalb: zuerst die Fragen, dann Titel und Titelbild, das Skript ganz am Schluss.
- Übergabe an die Shorts-Session (Regel des Nutzers, gemeldet am 28.12.2026): zusätzlich 3 Quizfragen mit Antworten, einer Zeile Erklärung und Zeitangabe (nur Inhalt des Videos, am Gesetz geprüft) und eine Idee für eine Infokarte mit Zeitangabe. Auch das fertige Video geht vor der Frage nach dem Hochladen an Ask Studio.

- Seit 30.12.2026: In der Mitte jedes Films eine zweite offene Frage, die später beantwortet wird. Nach der letzten Antwort höchstens 15 Sekunden bis zum Ende.
- Stockclips vor dem Einbau groß ansehen (Anfang und Mitte): kein lesbarer fremder Text, keine englischen Kalender. Gesperrt: px_stift_06 (Bankbeleg aus Brasilien), px_buch_04 (ungarisch), px_kalender_02 und px_kalender_05 (englisch), px_antenne_00 (russische Schrift am Fernseher). Immer in voller Auflösung prüfen, nicht als kleine Vorschau. Am 30.12.2026 in zwei geplanten Filmen gefunden, erst durch Ask Studio.
- Lehren aus der Kurve des Führerschein-Films (Ask Studio, gemeldet von der Shorts-Session am 30.12.2026: im Schnitt 1:11 Minuten, 33 %): 1. Die ersten 10 Sekunden sind eine einzige, klare Szene, keine schnellen Sprünge (bei 0:09 Fall von 93 auf 76 %). 2. Ein genanntes Detail ist markiert zu sehen, keine leere Karte. 3. Mitten in der Geschichte kein Aufruf zum Abo oder Teilen. 4. Nach dem letzten Rat höchstens 10 bis 15 Sekunden (vorher 40 Sekunden, Fall von 21 auf 7 %). 5. Keine Reihe von Terminen vorlesen, die den Zuschauer nicht betreffen. Das Bild zeigt, was gesagt wird.
- Schluss (Ask Studio, 30.12.2026): erst Abo in einem kurzen Satz, dann Frage an die Zuschauer, zuletzt der nächste Film. „Geschichte erfunden, Regeln echt, Quellen in der Beschreibung“ nur als großer Text, mindestens 5 Sekunden. Kein Abschiedssatz.
- Fragen an Ask Studio gehen über die Shorts-Session (Nutzer, 30.12.2026), sie schickt die Antwort zurück.
- Stimmen nie künstlich senken oder heben: Der Nutzer hat es sofort gehört (Vermieter, 31.12.2026). Lieber gleich eine passende Stimme entwerfen.

## Bild und Satz genau vergleichen (Nutzer, 31.12.2026)
- „Ich lese“: Lena liest wirklich (Handy, Ordner, Papier). Nie Hände, die tippen. `px_laptop_04` hat Männerhände, nicht für Lena.
- „Er geht“: man sieht, wie die Person durch die Tür hinausgeht. Keine Treppe, die nach oben führt.
- Ein Haus, ein Treppenhaus: `px_treppenhaus_00` (rotes Geländer) passt nicht zum Altbau und ist gesperrt.
- `zeigt` (Finger nach oben) nur, wenn dort etwas steht, also beim Abo-Knopf. Nicht bei „Nein“ oder „Auch nicht“.
- `nk_q_ruhig` (verzogener Mund, Augen zu) ist gesperrt.
- Vor jeder Abgabe: zu jedem gesprochenen Satz ein Bild aus dem fertigen Film ziehen und einzeln prüfen: Zeigt das Bild genau, was der Satz sagt? Passt das Gesicht? Passt der Ort zu den anderen Bildern? Erst dann geht der Film an den Nutzer.
- Gegenstände müssen im ganzen Film gleich aussehen (Nutzer, 01.01.2027: drei verschiedene Sparschweine). Ein Ding, ein Aussehen, auch bei freien Clips.
- Keine Szene mit dem malenden Kind (`px_malen`, Nutzer, 01.01.2027).

## Neugier mitten im Film: das fehlende Teil (Video von @elitecontentplaybook, vom Nutzer am 01.01.2027 geschickt, erste 60 von 92 Sekunden)
Der Einstieg holt die Leute, verloren gehen sie im Hauptteil. Das ist die Meinung des Kanals, kein Beweis. Passt zu unserem Hinweis von Ask Studio (Listen ermüden).
1. Erst sagen, was viele glauben („Dann zahlst du 100 und er zahlt 48“).
2. Nicht sofort „Das stimmt nicht“ sagen. Erst die Lücke: „Klingt logisch. Aber ein Satz fehlt.“
3. Dann zeigen, was fehlt: im Vertrag, im Gesetz, auf dem Zettel.
- Alle 60 bis 90 Sekunden eine solche Stelle, die Antwort kommt immer im selben Film.
- Nie „Das wollen sie dir verheimlichen“. Keine falschen Versprechen.
- Ab dem Film vom 04.02.2027. Fertige Januar-Filme bleiben.

## Untertitel wechseln die Farbe beim Sprechen (Nutzer, 02.01.2027, gilt für alle Videos)
- Jedes Wort steht zuerst weiß da und bekommt beim Sprechen die Farbe der Person: Lena gelb, Nachbar blau, Vermieter orange, Mutter und Tochter rosa, Chefin und Beraterin grün, Anrufer rot.
- Wichtige Wörter bleiben größer.
- Technik: `film-werkzeuge/worte.py <film>` nach dem `join`, dann `Film.tsx` mit der Komponente `Worte`.
- Auch fertige, noch nicht veröffentlichte Filme bekommen das vor dem Hochladen.
