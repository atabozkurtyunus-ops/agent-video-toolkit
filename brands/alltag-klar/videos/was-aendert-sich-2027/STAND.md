# Stand 16.12.2026 (Fassung für den 20.12.2026, 12:00)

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
- Uhrzeit: entschieden, Sonntag 20.12.2026 um 12:00 (deutsche Zeit), privat geplant, Kategorie 27. Upload nur nach Freigabe.

## 16.12 Taslak gerendert
- out/lang2027.final.mp4 (8:00, -14.6 LUFS, -1.9 dBTP, qc PASS mit 7 Warnungen zu ruhigen Standbildern). Keine Stille über 0,61 s außer dem geplanten Endbildschirm (5,6 s).
- KAPITEL in youtube.txt auf die neue Reihenfolge gesetzt.
- Offen: 18.12 Bundesrat (Kindergeld, Grundfreibetrag), Kanalzahlen am Abend, Finale am 19.12.

## 16.12 Nachmittag
- Teaser am Ende der Kapitel 1 bis 5, Abo-Hinweis in der Mitte (nach Rente).
- Neuer Schluss (Screenshot zuerst, Nummer 1 bis 6 in die Kommentare, "Rechts findest du kurze Videos zu jedem Thema"), Bilder neben den Fristen, größerer Baum.
- Playlist "Fristen und Geld 2027" privat angelegt (über Session "Alltag Klar Youtube"), ID laut Meldung PLNdNAk9rwPvA, 7 Shorts. Beim Veröffentlichen öffentlich machen und als Endbildschirm-Element setzen.
- Jeder Satz jetzt auf -24 LUFS angeglichen (tts_satzweise.py), "Thema drei: die Rente." neu gesprochen (war 10 dB zu leise).
- Satzenden mit 70 ms Ausblendung, Anfang 15 ms Einblendung (Klick zwischen Sätzen behoben).
- Kapak: B2 (31.12. Bahn-Abo weg? + 5 weitere Änderungen) gewählt. Nach dem 31.12. auf kapak_A oder kapak_alt_ab_januar wechseln.
- Untertitel 46 px (vorher 34), Quellenschild 34 px (vorher 28) mit Hintergrund, Bilder etwas kleiner und höher, damit nichts überlappt (Handy: 82 % der Aufrufe).
- Frühstart-Teil bewegter: Glas, das sich mit Münzen füllt (10 € bis 120 € bzw. 1.440 €), Kind wächst von 6 auf 18 Jahre, Antrag mit Stempel 'Nicht nötig'.
- Kap. 1, Sätze 25-27 (Bahn bis 10., Merk dir 31. Dezember, Bis dahin ...) neu gesprochen, Stimme passte nicht zu den Nachbarsätzen (F0 184-188 Hz statt ~220).
- Riester-Teil abwechslungsreicher: Vertrag wird getauscht (Riester -> Neu 2027), Kurve ohne Garantie, Glas bis 540 €, Sprechblasen bei 'neutral beraten'. Sparschwein nur noch bei '50 Cent'.
- Steuer: Wochenend-Kalender schneller (2. August kommt nach 1 s), Kreuz dünner, damit '31' lesbar bleibt; Karte 'Montag, 2. August' mit eigenem Kalender.
- Steuer: '31. Juli 2027' nicht mehr zweimal hintereinander ('Aber Achtung: Das ist ein Samstag.'), doppelte Karte 'Montag, 2. August' entfernt. Neue Regel: Daten und Summen bekommen einen Stiftkreis (PenRing) mit Stift-Geräusch.
- Klick-Geräusch bei jedem Bildwechsel entfernt (wurde als Knacken zwischen Sätzen gehört), Listen-Tick leiser. Sprachübergänge selbst geprüft: sauber.
- 7 Sätze neu gesprochen, deren Stimme von den Nachbarsätzen abwich (Bisher waren es 603 Euro; Die Rente.; Und jetzt geht es weiter; Das ist Montag, der 2. August; Das sind 70 Cent mehr; Schreib einfach die Nummer...; Dann hast du bis zum 31. Januar Zeit). Auswahl: Abstand zu Nachbarn (F0, Klangschwerpunkt), fallendes Satzende, Whisper 1.00.
- 19.12.: Kapitel-7-Liste um '31.12. Ansprüche aus 2023 verjähren' ergänzt (Nutzer: 'Tüm düzeltmeleri yap'). Finale 8:49, -14,2 LUFS.
- 19.12.: Quellenschild 'Stand 19.12.2026' (alle Quellen neu geprüft); DT: Briefkasten-Szene geteilt (15. Oktober Kalender, Brief vom Verkehrsunternehmen, Briefkasten nur bei 'Lies deine Post').
- 20.12.: Intro-Ende 'Los geht's.' statt 'Wir starten direkt mit Thema eins: dem Deutschlandticket.' (doppelte Nennung mit der Kapitelkarte). Kapitelzeiten neu.
- 20.12.: Bilder neben großen Zahlen wiederholen die Zahl nicht mehr (Ticket '2027', Lohnzettel Pfeil, Geldbörse 'Minijob', Karte 'Ø', Kalender '+7 Monate').
- 20.12.2026: Der Nutzer hat das Video selbst hochgeladen und für 20.12. 12:00 geplant (Datei md5 77775bde27d8…, 8:46). Upload-Auftrag an die PC-Session zurückgezogen.
- 20.12.2026: Angepinnter Kommentar gesetzt, Shorts als 'Ähnliches Video' mit dem langen Video verknüpft (vom Nutzer erledigt).
