# Geräusche für die Shorts

Gemacht mit earshot (Leonxlnx/earshot, Commit 7a7f7c5), CPU, ohne Schlüssel, Nutzung kostenlos auch kommerziell.

- click.wav: "soft UI click" (switch/small), Satzanfänge und Karten-Zeilen
- whoosh_fast.wav: "whoosh/fast", Szenenwechsel (0,4 s)
- pen.wav: "pencil/write" auf 0,8 s gekürzt, Kaynak-Markierung und Durchstreichen

Einbau: Sfx.tsx im Projekt unter src/ ablegen, Dateien nach public/sfx/ kopieren.

- alert.wav: "short attention alert" (warning/knock, 0,46 s), für "Achtung!" im langen Video 2027
- pop.wav: "pop/soft" (0,27 s), wenn das rote Ausrufezeichen erscheint

- dink_tick.wav: Ableitung von earshot "tick/glass", auf 0,45 s gekürzt. Listenpunkte, Kartenzeilen.
- dink_chime.wav: Ableitung von earshot "notify/pair" (marimba), auf 1,0 s gekürzt. Warnung, Schlussnotiz.
