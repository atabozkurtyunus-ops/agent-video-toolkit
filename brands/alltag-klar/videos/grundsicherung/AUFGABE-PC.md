Aufgabe für die PC-Session (projects/alltag-shorts):

1. Ordner entpacken: src/* nach projects/alltag-shorts/src/episodes/ (Grundsicherung.tsx, SourceCard.tsx, bg-*.json),
   public/grundsicherung/ nach projects/alltag-shorts/public/grundsicherung/.
2. Ton mit Stimme A neu erzeugen (script.txt, eine Zeile), wie gewohnt mit tools/qwen3_tts.py und voice/stimme-a.wav,
   nach public/grundsicherung/raw.mp3. Whisper prüfen: Text muss exakt script.txt sein, 165–180 Wörter/Minute.
   Achte auf "Morgen geht es um Geschenke." als eigenen Satz.
3. bg-timing.json aus der neuen Aufnahme neu schreiben (Satz-Starts und Wort-Zeiten, gleiche Struktur).
4. In Grundsicherung.tsx: Audio-Pfad auf grundsicherung/raw.mp3, Bildpfad auf grundsicherung/source.png,
   Hauslook aus kit.tsx übernehmen (Untertitel bei top 1330, eigene Icons), Dauer = Tonlänge + 0,5 s.
5. hookscore_de.py für den Hook "Zweimal den Termin im Jobcenter verpasst?" (Ziel 70+).
6. Render, qc.py --render --fix, Kontrollbild schicken. NICHTS hochladen ohne mein "onay".
   Upload-Texte: public/grundsicherung/youtube.txt. Kategorie 27, de, 12.12. 20:00, Playlist Fristen & Termine.
