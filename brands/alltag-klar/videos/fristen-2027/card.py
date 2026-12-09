import sys
FS, out, H = sys.argv[1], sys.argv[2], int(sys.argv[3])
rows = [
 ("1.1.", "Mindestlohn: 14,60 € pro Stunde", "Bisher 13,90 €, brutto.", "Prüf deine Lohnabrechnung im Februar."),
 ("1.1.", "Minijob: bis 633 € im Monat", "Bisher 603 €.", "Du darfst mehr verdienen."),
 ("1.1.", "Deutschlandticket: 66,80 € im Monat", "Bisher 63 €.", "Prüf dein Abo. Manche brauchen deine Zustimmung."),
 ("neu", "Frühstart-Rente: 10 € im Monat", "Kinder von 6 bis 18, ab Jahrgang 2020. Gilt rückwirkend ab 2026.", "Kein Antrag nötig."),
 ("1.1.", "Riester endet für neue Verträge", "Neue Produkte, z. B. ein Altersvorsorgedepot.", "Alter Vertrag? Wechsel ist freiwillig."),
 ("2.8.", "Steuererklärung 2026 abgeben", "Wenn du musst und ohne Steuerberatung.", "Der 31. Juli ist ein Samstag, also gilt Montag."),
]
tall = H > 1500
pad = 64
html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: Fira; font-weight: 400; src: url('file://{FS}/fira-sans-latin-400-normal.woff2'); }}
@font-face {{ font-family: Fira; font-weight: 700; src: url('file://{FS}/fira-sans-latin-700-normal.woff2'); }}
@font-face {{ font-family: Fira; font-weight: 900; src: url('file://{FS}/fira-sans-latin-900-normal.woff2'); }}
* {{ box-sizing: border-box; margin: 0; }}
body {{ width: 1080px; height: {H}px; background: #f4efe6; font-family: Fira; color: #0e2750; padding: {pad + (90 if tall else 0)}px {pad}px; position: relative; }}
.brand {{ font-weight: 700; font-size: 26px; letter-spacing: 5px; color: #334a73; display: flex; align-items: center; gap: 12px; }}
.brand i {{ width: 14px; height: 14px; border-radius: 7px; background: #f2c94c; display: inline-block; }}
h1 {{ font-weight: 900; font-size: 84px; line-height: 1.02; margin-top: 26px; }}
h1 span {{ background: #f2c94c; padding: 0 12px; margin-left: -12px; }}
.rows {{ margin-top: {56 if tall else 36}px; display: flex; flex-direction: column; gap: {22 if tall else 12}px; }}
.row {{ display: grid; grid-template-columns: 118px 1fr; gap: 22px; align-items: start; padding-top: {22 if tall else 12}px; border-top: 3px solid #0e2750; }}
.d {{ font-weight: 900; font-size: {44 if tall else 38}px; line-height: 1; }}
.w {{ font-weight: 900; font-size: {38 if tall else 33}px; line-height: 1.1; }}
.n {{ font-size: {28 if tall else 25}px; color: #334a73; margin-top: 4px; }}
.t {{ font-weight: 700; font-size: {28 if tall else 25}px; margin-top: 6px; }}
.t:before {{ content: "→ "; }}
.foot {{ position: absolute; left: {pad}px; right: {pad}px; bottom: {pad + (70 if tall else 0)}px; font-size: {24 if tall else 21}px; color: #334a73; line-height: 1.35; }}
.open {{ font-weight: 700; color: #e5484d; font-size: {28 if tall else 25}px; margin-bottom: 10px; }}
</style></head><body>
<div class="brand"><i></i>ALLTAG KLAR</div>
<h1>Was ändert sich 2027?<br><span>Das betrifft dein Geld</span></h1>
<div class="rows">""" + "".join(f'<div class="row"><div class="d">{d}</div><div><div class="w">{w}</div><div class="n">{n}</div><div class="t">{t}</div></div></div>' for d, w, n, t in rows) + f"""</div>
<div class="foot"><div class="open">Noch offen: Kindergeld und Grundfreibetrag 2027.</div>
<b>Stand: 9. Dezember 2026</b> · Quellen: Bundesregierung (Mindestlohn, Deutschlandticket, Altersvorsorge, Frühstart-Rente), § 149 und § 108 AO</div>
</body></html>"""
open(out, 'w').write(html)
