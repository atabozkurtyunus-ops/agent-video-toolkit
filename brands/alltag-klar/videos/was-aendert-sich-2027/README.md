# Was ändert sich 2027? Das betrifft dein Geld

Langes Video für den 30.12.2026, 16:9. Arbeitsordner auf dem Rechner: projects/alltag-2027-lang/ (nicht im Repo);
dieser Ordner hält den Stand, damit eine neue Sitzung weitermachen kann.

- gliederung.md: Kapitel, Reihenfolge, Länge, offene Punkte
- VOICEOVER-SCRIPT.md: Sprechertext
- kapitel.md: Karten pro Kapitel (Was ändert sich? / Achtung / Vergiss nicht / Letzter Tag)
- facts.md: jede Zahl mit Quelle und Prüfdatum
- youtube.txt: Titel, Beschreibung, Tags (nicht hochgeladen)
- audio/: Ton pro Kapitel (Markenstimme, Qwen3) mit Satz-Zeiten in NN-timing.json
- quellen/: Bildschirmfotos der Quellen vom 9.12.2026
- tts_satzweise.py: erzeugt den Ton Satz für Satz (Pfade zeigen auf projects/alltag-2027-lang/)
- remotion/: das Video (Lang2027). Ton aus ../audio nach public/audio kopieren, dann `npm install` und
  `npx remotion render src/index.ts Lang2027 out/lang2027.mp4`. art.tsx zeichnet die Alltagsbilder,
  episode.ts legt fest, was bei welchem Satz zu sehen ist. shot_quote.cjs fotografiert eine Quelle (nicht mehr im Bild).
