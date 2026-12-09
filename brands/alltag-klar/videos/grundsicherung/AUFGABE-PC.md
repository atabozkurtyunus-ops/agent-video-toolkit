Aufgabe für die PC-Session (projects/alltag-shorts):

1. Ordner entpacken: src/* nach projects/alltag-shorts/src/episodes/ (Grundsicherung.tsx, SourceCard.tsx, bg-*.json),
   public/grundsicherung/ nach projects/alltag-shorts/public/grundsicherung/.
2. Ton: seit 9.12.2026 ist die Markenstimme Standard, NICHT Stimme A. Die fertige Aufnahme liegt beim Nutzer
   (grundsicherung-ses.mp3); neu erzeugen nur mit `uv run tools/voiceover.py --provider qwen3 --brand alltag-klar --cloud modal`.
3. Nur bei neuer Aufnahme: bg-timing.json neu schreiben (Satz-Starts und Wort-Zeiten, gleiche Struktur).
4. In Grundsicherung.tsx: Audio-Pfad auf grundsicherung/raw.mp3, Bildpfad auf grundsicherung/source.png,
   Hauslook aus kit.tsx übernehmen (Untertitel bei top 1330, eigene Icons), Dauer = Tonlänge + 0,5 s.
5. hookscore_de.py für den Hook "Zweimal den Termin im Jobcenter verpasst?" (Ziel 70+).
6. Render, qc.py --render --fix, Kontrollbild schicken. NICHTS hochladen ohne mein "onay".
   Upload-Texte: public/grundsicherung/youtube.txt. Kategorie 27, de, 12.12. 20:00, Playlist Fristen & Termine.
