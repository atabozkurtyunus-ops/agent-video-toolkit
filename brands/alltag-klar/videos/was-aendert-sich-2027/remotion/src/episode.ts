// What is on screen, chapter by chapter. Every beat starts on a sentence (index into NN-timing.json)
// and holds until the next beat. Every number here is in ../../facts.md.
// Fassung für den 20.12.2026: Reihenfolge nach Interesse (referenzen.md), jede Szene mit Bild.

import { Art } from './art';
type Extra = { art?: Art; src?: string };
export type Beat = Extra & (
  | { s: number; k: 'hook'; words: string; tone?: 'red' | 'yellow' | 'white' }
  | { s: number; k: 'title' }
  | { s: number; k: 'statement'; text: string; sub?: string; tone?: 'red' | 'plain' }
  | { s: number; k: 'change'; old: string; now: string; unit: string; pill: string; tone: 'red' | 'green' }
  | { s: number; k: 'figure'; value: string; unit: string; note?: string }
  | { s: number; k: 'rows'; head?: string; rows: { s: number; text: string; strong?: boolean }[] }
  | { s: number; k: 'card'; kind: 'achtung' | 'vergiss' | 'frist' | 'tipp' | 'hinweis'; text: string; sub?: string }
  | { s: number; k: 'source'; id: string; url: string; name: string }
  | { s: number; k: 'dates'; dates: string[]; hi?: { s: number; i: number } }
  | { s: number; k: 'close' }
  | { s: number; k: 'end' });

export type Chapter = {
  n: number;            // audio file index: 0 = opening, 7 = close
  title: string;        // two lines at most, broken with \n
  chip?: string;        // label on the top bar
  date?: string;        // date on the top bar
  frist?: string;       // under the title on the chapter card
  beats: Beat[];
};

export const CHECKED = 'Stand 16.12.2026';

export const CHAPTERS: Chapter[] = [
  {
    n: 0, title: 'Was ändert sich 2027?', beats: [
      { s: 0, k: 'hook', words: '31. Dezember:\nBahn-Abo weg', tone: 'red', art: { a: 'phone', status: 'Kündigung eingeleitet', button: 'Abo reaktivieren', tapAt: 9999 } },
      { s: 1, k: 'hook', words: 'Gleich:\ndie Lösung', tone: 'yellow', art: { a: 'phone', status: 'Kündigung eingeleitet', button: 'Abo reaktivieren', tapAt: 40 } },
      { s: 2, k: 'hook', words: 'Willkommen bei\nAlltag Klar', tone: 'white', art: { a: 'calendar', day: '2027', month: 'NEU AB JANUAR', tone: 'navy' } },
      { s: 3, k: 'rows', head: 'Sechs Änderungen für dein Geld:', rows: [
        { s: 4, text: '1  Deutschlandticket' }, { s: 5, text: '2  Mindestlohn und Minijob' }, { s: 6, text: '3  Rente' },
        { s: 7, text: '4  Krankenkasse' }, { s: 8, text: '5  Steuererklärung' }, { s: 9, text: '6  Grundsteuer' }], art: { a: 'list', dates: ['31 DEZ', '1 JAN', '31 JAN', '15 FEB'] } },
      { s: 10, k: 'statement', text: 'Alle Zahlen aus\noffiziellen Quellen.', sub: 'Die Quelle steht unten im Bild.', art: { a: 'letter', label: 'Offizielle Quelle' } },
      { s: 11, k: 'hook', words: 'Viel Spaß\nbeim Zuschauen!', tone: 'yellow', art: { a: 'smile' } },
      { s: 12, k: 'hook', words: 'Thema eins:\nDeutschland-\nticket', tone: 'yellow', art: { a: 'ticket', old: '63 €', price: '66,80 €' } },
    ],
  },
  {
    n: 1, title: 'Deutschlandticket', chip: 'Ticket', date: '31.12.', frist: 'Letzter Tag fürs Bahn-Abo: 31.12.2026', beats: [
      { s: 1, k: 'change', old: '63 €', now: '66,80 €', unit: 'im Monat, ab 1. Januar 2027', pill: '+3,80 €', tone: 'red', art: { a: 'ticket', old: '63 €', price: '66,80 €' }, src: 'Bundesregierung, Deutschlandticket' },
      { s: 4, k: 'rows', rows: [{ s: 4, text: '3,80 € × 12 Monate' }, { s: 4, text: '= 45,60 € mehr im Jahr', strong: true }, { s: 6, text: 'Viele Abos: automatisch angepasst' }], art: { a: 'wallet', amount: '45,60 €' } },
      { s: 8, k: 'card', kind: 'achtung', text: 'Abo bei der Bahn?\nZustimmung nötig.', sub: 'Frist war der 30. November. Ohne Zustimmung endet das Abo am 31. Dezember.', art: { a: 'phone', status: 'Kündigung eingeleitet', button: 'Zustimmen', tapAt: 9999 }, src: 'Deutsche Bahn, Deutschland-Ticket' },
      { s: 12, k: 'card', kind: 'frist', text: '31. Dezember 2026', sub: 'Bis dahin kannst du dein Bahn-Abo reaktivieren.', art: { a: 'calendar', day: '31', month: 'DEZEMBER' } },
      { s: 14, k: 'rows', head: 'So geht es:', rows: [
        { s: 14, text: 'DB Navigator oder Aboportal öffnen' }, { s: 15, text: 'Steht da „Kündigung eingeleitet“?' },
        { s: 16, text: 'Auf „Abo reaktivieren“ tippen', strong: true }], art: { a: 'phone', status: 'Kündigung eingeleitet', button: 'Abo reaktivieren', tapAt: 80 }, src: 'Deutsche Bahn, Deutschland-Ticket' },
      { s: 18, k: 'card', kind: 'hinweis', text: 'Bestellt ab 15. Oktober?\nDann musst du nichts tun.', sub: 'Anderes Verkehrsunternehmen? Es meldet sich bei dir.', art: { a: 'mailbox' } },
      { s: 22, k: 'card', kind: 'vergiss', text: 'Lies Post und E-Mails\nvon deinem Verkehrsunternehmen.', art: { a: 'mailbox' } },
      { s: 23, k: 'statement', text: 'Zu teuer?\nMonatlich kündbar.', sub: 'Bei der Bahn bis zum 10. eines Monats.', art: { a: 'calendar', day: '10', month: 'JEDEN MONAT', tone: 'navy' } },
      { s: 26, k: 'card', kind: 'frist', text: '31. Dezember', sub: 'Merk dir: Bis dahin kannst du dein Bahn-Abo retten.', art: { a: 'calendar', day: '31', month: 'DEZEMBER' } },
      { s: 28, k: 'hook', words: 'Gleich:\nMindestlohn', tone: 'yellow', art: { a: 'payslip', label: 'Stundenlohn', value: '? €' } },
    ],
  },
  {
    n: 2, title: 'Mindestlohn\nund Minijob', chip: 'Lohn', date: 'Feb.', frist: 'Im Februar die Lohnabrechnung prüfen', beats: [
      { s: 1, k: 'change', old: '13,90 €', now: '14,60 €', unit: 'pro Stunde, brutto, ab 1. Januar 2027', pill: '+70 Cent', tone: 'green', art: { a: 'payslip', label: 'Stundenlohn', value: '14,60 €' }, src: 'Mindestlohnanpassungsverordnung § 1' },
      { s: 6, k: 'rows', head: 'Was heißt das im Monat?', rows: [
        { s: 6, text: '0,70 € × 40 Stunden pro Woche' }, { s: 7, text: '× etwa 4,33 Wochen im Monat' },
        { s: 8, text: '≈ 121 € mehr im Monat', strong: true }, { s: 9, text: 'Brutto, also vor den Abzügen' }], art: { a: 'wallet', amount: '+121 €' } },
      { s: 10, k: 'change', old: '603 €', now: '633 €', unit: 'Minijob-Grenze im Monat, ab 1. Januar 2027', pill: '+30 €', tone: 'green', art: { a: 'wallet', amount: '633 €' }, src: 'Bundesregierung, Mindestlohn' },
      { s: 13, k: 'rows', head: 'So rechnet das Gesetz:', rows: [
        { s: 14, text: 'Zehn Stunden pro Woche zum Mindestlohn' }, { s: 15, text: 'Mindestlohn × 130 ÷ 3' },
        { s: 16, text: '14,60 € × 130 ÷ 3 = 632,67 €' }, { s: 18, text: 'Aufgerundet: 633 €', strong: true }, { s: 19, text: 'Steigt der Mindestlohn, steigt die Grenze' }], art: { a: 'payslip', label: 'Minijob', value: '633 €' }, src: 'SGB IV § 8 Absatz 1a' },
      { s: 20, k: 'card', kind: 'achtung', text: 'Regelmäßig mehr\nals 633 €? Dann kein\nMinijob mehr.', sub: 'Darüber nur unvorhersehbar und in höchstens zwei Monaten im Jahr.', art: { a: 'payslip', label: 'Minijob', value: '633 €' }, src: 'SGB IV § 8' },
      { s: 24, k: 'card', kind: 'vergiss', text: 'Prüf deine Lohnabrechnung\nfür Januar.', sub: 'Weniger als 14,60 € pro Stunde? Sprich mit deinem Chef.', art: { a: 'payslip', label: 'Stundenlohn', value: '14,60 €' } },
      { s: 28, k: 'card', kind: 'frist', text: 'Februar', sub: 'Merk dir: Dann kommt die erste Abrechnung mit dem neuen Lohn.', art: { a: 'calendar', day: 'FEB', month: '2027', tone: 'navy' } },
      { s: 30, k: 'hook', words: 'Gleich:\nGeld fürs Kind', tone: 'yellow', art: { a: 'child', coin: '10 €' } },
    ],
  },
  {
    n: 3, title: 'Rente', chip: 'Rente', date: '1.1.', frist: 'Frühstart-Rente und neue Förderung', beats: [
      { s: 1, k: 'statement', text: 'Zuerst die Kinder:\ndie Frühstart-Rente.', art: { a: 'child', coin: '10 €' }, src: 'Bundesregierung, Frühstartrente' },
      { s: 3, k: 'figure', value: '10 €', unit: 'im Monat vom Staat ins Depot', note: 'Für Kinder von 6 bis 18, ab Jahrgang 2020', art: { a: 'jar', to: 120, label: '1 Jahr' }, src: 'Bundesregierung, Frühstartrente' },
      { s: 4, k: 'statement', text: 'Von 6 bis 18 Jahre.', sub: 'Für Kinder ab dem Jahrgang 2020.', art: { a: 'grow', from: 6, to: 18 }, src: 'Bundesregierung, Frühstartrente' },
      { s: 5, k: 'rows', rows: [{ s: 5, text: '10 € × 12 Monate × 12 Jahre' }, { s: 5, text: '= bis zu 1.440 €', strong: true }], art: { a: 'jar', to: 1440, label: '12 Jahre' } },
      { s: 6, k: 'card', kind: 'tipp', text: 'Kein Antrag nötig.', sub: 'Ohne eigenes Depot legt der Staat das Geld trotzdem an.', art: { a: 'letter', label: 'Antrag', stamp: 'Nicht\nnötig' } },
      { s: 8, k: 'card', kind: 'vergiss', text: 'Für die 10 € musst du\nnichts tun.', art: { a: 'child', coin: '10 €' } },
      { s: 9, k: 'statement', text: 'Und für dich?\nRiester wird abgelöst.', sub: 'Ab 1. Januar 2027: neue Förderung für die private Altersvorsorge.', art: { a: 'swap', old: 'Riester', now: 'Neu 2027' }, src: 'Deutsche Rentenversicherung' },
      { s: 12, k: 'statement', text: 'Neu: Depot\nohne Garantie.', sub: 'Das Altersvorsorgedepot.', art: { a: 'wave', label: 'Es kann auch fallen' }, src: 'Deutsche Rentenversicherung' },
      { s: 13, k: 'rows', head: 'Wie viel gibt der Staat dazu?', rows: [
        { s: 14, text: '50 Cent je Euro auf die ersten 360 €' }, { s: 16, text: '= 180 €' }], art: { a: 'piggy', coin: '+50 Cent' }, src: 'Deutsche Rentenversicherung' },
      { s: 17, k: 'rows', head: 'Dazu kommt:', rows: [
        { s: 17, text: '25 Cent je Euro auf weitere bis zu 1.440 €' }, { s: 18, text: '= 360 €' },
        { s: 19, text: 'Zusammen bis zu 540 € im Jahr', strong: true }, { s: 20, text: 'bei 1.800 € Beitrag im Jahr' }], art: { a: 'jar', to: 540, label: 'pro Jahr', frames: 271 }, src: 'Deutsche Rentenversicherung' },
      { s: 21, k: 'rows', head: 'Ein Beispiel:', rows: [
        { s: 21, text: '30 € im Monat = 360 € im Jahr' }, { s: 23, text: 'Der Staat gibt 180 € dazu', strong: true }], art: { a: 'wallet', amount: '+180 €' } },
      { s: 24, k: 'figure', value: 'bis 300 €', unit: 'pro Kind', note: 'Einen Euro für jeden gesparten Euro', art: { a: 'child', coin: '+1 €' } },
      { s: 26, k: 'statement', text: 'Schon Riester?\nDer Vertrag\nläuft weiter.', art: { a: 'letter', label: 'Riester-Vertrag' } },
      { s: 28, k: 'card', kind: 'achtung', text: 'Neuer Vertrag dazu?\nDann gelten die neuen\nRegeln auch für den alten.', art: { a: 'letter', label: 'Riester-Vertrag' }, src: 'Deutsche Rentenversicherung' },
      { s: 29, k: 'card', kind: 'vergiss', text: 'Nichts überstürzt\nabschließen. Lass dich\nneutral beraten.', art: { a: 'talk' } },
      { s: 31, k: 'hook', words: 'Abonniere\nAlltag Klar', tone: 'white', art: { a: 'phone', status: 'Alltag Klar', button: 'Abonnieren', tapAt: 40 } },
      { s: 35, k: 'hook', words: 'Gleich:\nKrankenkasse', tone: 'yellow', art: { a: 'card', value: '?' } },
    ],
  },
  {
    n: 4, title: 'Krankenkasse', chip: 'Kasse', date: '31.1.', frist: 'Wechseln bis 31.1.2027, wenn sie im Januar erhöht', beats: [
      { s: 1, k: 'statement', text: 'Den Zusatzbeitrag legt\njede Kasse selbst fest.', art: { a: 'card', value: '?' } },
      { s: 3, k: 'figure', value: '2,9 %', unit: 'Durchschnitt 2027', note: 'Genau wie 2026', art: { a: 'card', value: '2,9 %' }, src: 'BMG, Bundesanzeiger 30.10.2026' },
      { s: 7, k: 'statement', text: 'Der Durchschnitt ist\nnur ein Rechenwert.', sub: 'Deine Kasse kann trotzdem teurer werden.', art: { a: 'card', value: '?' } },
      { s: 9, k: 'card', kind: 'achtung', text: 'Kasse erhöht?\nDann darfst\ndu wechseln.', sub: 'Auch wenn du normalerweise 12 Monate gebunden bist.', art: { a: 'switch' }, src: 'SGB V § 175 Absatz 4' },
      { s: 14, k: 'card', kind: 'frist', text: '31. Januar 2027', sub: 'wenn deine Kasse im Januar erhöht', art: { a: 'calendar', day: '31', month: 'JANUAR' }, src: 'SGB V § 175 Absatz 4' },
      { s: 15, k: 'rows', rows: [
        { s: 15, text: 'Du kündigst nicht selbst' }, { s: 16, text: 'Die neue Kasse meldet das für dich' },
        { s: 17, text: 'Wechsel im Januar: neue Kasse ab 1. April', strong: true }], art: { a: 'switch' } },
      { s: 18, k: 'card', kind: 'vergiss', text: 'Prüf im Januar den\nZusatzbeitrag deiner Kasse.', sub: 'Liste aller Kassen: GKV-Spitzenverband. Neue Sätze stehen dort ab dem Tag, an dem sie gelten.', art: { a: 'card', value: '?' } },
      { s: 22, k: 'card', kind: 'frist', text: '31. Januar', sub: 'Merk dir: Bis dahin darfst du wechseln, wenn deine Kasse im Januar teurer wird.', art: { a: 'calendar', day: '31', month: 'JANUAR' } },
      { s: 24, k: 'hook', words: 'Nicht der\n31. Juli', tone: 'red', art: { a: 'calendar', day: '31', month: 'JULI', cross: true } },
    ],
  },
  {
    n: 5, title: 'Steuererklärung\nfür 2026', chip: 'Steuer', date: '2.8.', frist: 'Geld zurück: 4 Jahre Zeit', beats: [
      { s: 1, k: 'statement', text: 'Geld vom\nFinanzamt zurück?', sub: 'Dann gibst du freiwillig ab.', art: { a: 'wallet', amount: 'Geld zurück' } },
      { s: 3, k: 'figure', value: '4 Jahre', unit: 'Zeit für die freiwillige Erklärung', note: 'Für 2026 also bis Ende 2030', art: { a: 'calendar', day: '2030', month: 'BIS ENDE', tone: 'navy' }, src: 'Abgabenordnung §§ 169, 170' },
      { s: 5, k: 'figure', value: '31.7.2027', unit: 'wenn du abgeben musst', note: 'Sieben Monate nach Jahresende', art: { a: 'calendar', day: '31', month: 'JULI', tone: 'navy' }, src: 'Abgabenordnung § 149' },
      { s: 7, k: 'card', kind: 'achtung', text: 'Der 31. Juli 2027\nist ein Samstag.', art: { a: 'weekend' }, src: 'Abgabenordnung § 108' },
      { s: 9, k: 'card', kind: 'frist', text: 'Montag, 2. August 2027', sub: 'wenn du abgeben musst, ohne Steuerberatung', art: { a: 'calendar', day: '2', month: 'MO AUGUST' }, src: 'Abgabenordnung § 108' },
      { s: 10, k: 'rows', rows: [
        { s: 10, text: 'Mit Steuerberater oder Lohnsteuerhilfeverein:' }, { s: 12, text: 'normalerweise bis Ende Februar 2028', strong: true }], art: { a: 'calendar', day: 'FEB', month: '2028', tone: 'navy' }, src: 'Abgabenordnung § 149' },
      { s: 13, k: 'card', kind: 'tipp', text: 'Dein Chef schickt die Lohndaten\nbis Ende Februar ans Finanzamt.', sub: 'Danach abgeben, dann sind die Daten schon da.', art: { a: 'payslip', label: 'Lohndaten 2026', value: '✓' } },
      { s: 15, k: 'card', kind: 'frist', text: '2. August', sub: 'Merk dir: wenn du abgeben musst.', art: { a: 'calendar', day: '2', month: 'AUGUST' } },
      { s: 17, k: 'hook', words: 'Nur 1 Monat\nZeit', tone: 'red', art: { a: 'letter', label: 'Bescheid', stamp: '1 Monat\nEinspruch' } },
    ],
  },
  {
    n: 6, title: 'Grundsteuer', chip: 'Grundsteuer', date: '15.2.', frist: 'Erste Rate am 15.2.2027', beats: [
      { s: 1, k: 'statement', text: 'Die zahlt normalerweise,\nwem die Wohnung gehört.', sub: 'Oder das Haus.', art: { a: 'house' } },
      { s: 2, k: 'statement', text: 'Bundesweit 2027:\nnichts Neues.', sub: 'Aber deine Gemeinde darf ihren Hebesatz ändern.', art: { a: 'house' } },
      { s: 4, k: 'statement', text: 'Neuer Hebesatz?\nNeuer Bescheid.', art: { a: 'mailbox' } },
      { s: 5, k: 'card', kind: 'achtung', text: 'Neuer Bescheid?\nSofort prüfen.', sub: 'Für einen Einspruch hast du nur einen Monat.', art: { a: 'letter', label: 'Grundsteuerbescheid', stamp: '1 Monat\nEinspruch' }, src: 'AO § 355' },
      { s: 7, k: 'statement', text: 'Vergiss die\nerste Rate nicht.', sub: 'Normalerweise in vier Teilen.', art: { a: 'list', dates: ['15 FEB', '15 MAI', '15 AUG', '15 NOV'] }, src: 'Grundsteuergesetz § 28' },
      { s: 10, k: 'card', kind: 'hinweis', text: 'In Hamburg gelten\neigene Regeln.', art: { a: 'house' } },
      { s: 11, k: 'card', kind: 'frist', text: '15. Februar', sub: 'Merk dir: Und einen Monat Zeit für einen Einspruch.', art: { a: 'calendar', day: '15', month: 'FEBRUAR' } },
    ],
  },
  { n: 7, title: 'Alle Fristen', beats: [{ s: 0, k: 'close' }, { s: 6, k: 'end' }] },
];
