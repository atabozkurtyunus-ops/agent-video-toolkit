# Was ändert sich 2027? Das betrifft dein Geld

Langes Video, 16:9, Mittwoch 30.12.2026. Stand der Gliederung: 9.12.2026.
Reihenfolge nach Frist: das Dringendste zuerst. Oben steht das ganze Video eine Leiste mit sechs
Kalender-Chips, eins pro Kapitel; der Chip des laufenden Kapitels leuchtet, am Ende ist die Leiste die
Zusammenfassung.

| # | Kapitel | Letzter Tag | Länge | Wörter (150/min) |
|---|---|---|---|---|
| 0 | Einstieg: "Ab Januar ändert sich viel bei deinem Geld. Eine Frist endet schon morgen." | | 0:25 | 60 |
| 1 | Deutschlandticket: 66,80 Euro | 31.12.2026 (DB-Abo reaktivieren) | 1:30 | 225 |
| 2 | Mindestlohn und Minijob: 14,60 Euro, 633 Euro | keine | 1:45 | 260 |
| 3 | Krankenkasse: Zusatzbeitrag und Wechsel | 31.1.2027 (bei Erhöhung im Januar) | 1:45 | 260 |
| 4 | Grundsteuer: Bescheid prüfen | 15.2.2027 (erste Rate) | 1:15 | 190 |
| 5 | Rente: Riester wird abgelöst, Frühstart-Rente | keine | 2:00 | 300 |
| 6 | Steuererklärung für 2026 | 2.8.2027 (Pflicht), Ende 2030 (freiwillig) | 1:30 | 225 |
| 7 | Schluss: die Leiste als Zusammenfassung, eine Frage für die Kommentare | | 0:30 | 75 |
| | Summe | | etwa 10:40 | etwa 1.600 |

Jedes Kapitel: Was ändert sich? / Achtung / Vergiss nicht / Letzter Tag (siehe kapitel.md).
Jede Zahl: facts.md. Jede Quelle einmal als SourceCard im Bild.

## Noch zu tun vor dem Skript

- 19.12.2026: Bundesrat vom 18.12. prüfen (Kindergeld 267 Euro, Grundfreibetrag 12.564 Euro). Beschlossen:
  kurzer Block in Kapitel 6 oder eigener Block. Nicht beschlossen: nicht erwähnen.
- Grundsicherungsgeld: Regelsatz 2027 noch offen. Nur erwähnen, wenn bis zum Skript amtlich.
- Grundsteuer-Affiliate: kein Produkt festgelegt, also kein Link.
- Kurz vor dem Upload alle Zahlen noch einmal prüfen (besonders Deutschlandticket und Krankenkasse).
- Shorts danach (Plan 2027-01): Kapitel 4, 2 und 3.

## Stimme (Entscheidung 9.12.2026)

Wie beim Short "Fristen 2027": Alltag Klar Markenstimme, Qwen3, `--provider qwen3 --brand alltag-klar --cloud modal`
(brands/alltag-klar/voice.json, assets/voice-design-ref.wav). Nicht Stimme A. Ton pro Kapitel in audio/scenes/.

## Skript-Länge (Entwurf 1)

1.188 Wörter, etwa 7,9 min bei 150 Wörtern pro Minute; mit Kapitelkarten und Quellenkarten etwa 8,5 min.

## Ton (Entwurf 1, 9.12.2026)

Satzweise erzeugt (ganze Kapitel liefen auf Modal in einen Timeout), Ränder jedes Satzes gekürzt, 0,35 s
Pause zwischen Sätzen. Kapitel: audio/scenes/NN.mp3 mit NN-timing.json (Satzanfang und -ende für die Szenen).
Länge: 486 s Sprache, etwa 8:06; mit Kapitelkarten etwa 8:30 bis 9:00. Tempo 126 bis 156 Wörter pro Minute.
Nicht automatisch geprüft: ob jedes Wort richtig gesprochen ist (kein Whisper im Container). Vorhören, vor allem
Zahlen und Daten. Vorhördatei: audio/vorhoer-komplett.mp3 (auf -16 LUFS normalisiert).
