# Stand 16.12.2026 (Fassung für den 20.12.2026, 10:00)

Fertig:
- Zahlen am 16.12. neu geprüft (facts.md), Vorbilder und Interesse pro Thema (referenzen.md).
- Reihenfolge nach Ask Studio: Deutschlandticket, Mindestlohn und Minijob, Rente (Frühstart zuerst), Krankenkasse, Steuer, Grundsteuer.
- Einstieg mit Hook A ("Vergisst du eine Sache ... am 31. Dezember weg"), dann "Willkommen bei Alltag Klar" und die Themen.
- Ton neu (audio/, 167 Sätze): Satzenden geprüft (tools/pitch.py, kein Aussagesatz steigt), Wörter geprüft (tools/asr.py, Whisper small).
- Bild: Hook-Szenen ohne Markenleiste, Bild in jeder Szene, Zoom auf Daten und Zahlen, Endbildschirm (20 s) mit Kommentarfrage und Adventsgruß.
- youtube.txt: einfache Sprache, Links in Kapitel-Reihenfolge.

Offen:
- Render des Entwurfs lief beim Schließen (nicht im Repo, 110 MB). Neu rendern: remotion/, Ton aus audio/ nach public/audio.
- 18.12.: Bundesrat (Kindergeld, Grundfreibetrag) prüfen; beschlossen: Kapitel nach der Rente, sonst nichts.
- 18.12. abends: Aufrufe des Kanals erneut ablesen (referenzen.md).
- Danach: QC, -14 LUFS, Kapitel-Zeitmarken in youtube.txt, Kapitel-Ton prüfen, Kapitel-Thumbnail prüfen, 19.12. an Kanalbetreiber senden.
- Uhrzeit: Ask Studio schlägt 12:00 oder 16:00 statt 10:00 vor. Entscheidung offen.

## 16.12 Taslak gerendert
- out/lang2027.final.mp4 (8:00, -14.6 LUFS, -1.9 dBTP, qc PASS mit 7 Warnungen zu ruhigen Standbildern). Keine Stille über 0,61 s außer dem geplanten Endbildschirm (5,6 s).
- KAPITEL in youtube.txt auf die neue Reihenfolge gesetzt.
- Offen: 18.12 Bundesrat (Kindergeld, Grundfreibetrag), Kanalzahlen am Abend, Finale am 19.12.
