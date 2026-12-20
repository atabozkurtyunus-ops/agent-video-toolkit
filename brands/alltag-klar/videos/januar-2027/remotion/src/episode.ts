// What is on screen, chapter by chapter. Every beat starts on a sentence (index into NN-timing.json)
// and holds until the next beat. Every number here is in brands/alltag-klar/videos/januar-2027/facts.md.
// Video: "Neu seit 1. Januar: Strom billiger, Pflege teurer" (Januar 2027).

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

// The day the facts were last checked against the source. Update after the check before voicing.
export const CHECKED = 'Stand 20.12.2026';
const BR = 'Bundesrat';
const U = 'bundesrat.de/DE/plenum/bundesrat-kompakt/26/';

export const CHAPTERS: Chapter[] = [
  {
    n: 0, title: 'Neu seit 1. Januar', beats: [
      { s: 0, k: 'hook', words: 'Weniger Steuer\nauf Strom', tone: 'yellow', art: { a: 'meter' } },
      { s: 1, k: 'hook', words: 'Bis zu\n2,3 Cent', tone: 'white', art: { a: 'bolt' } },
      { s: 2, k: 'hook', words: 'Gibt dein\nAnbieter das weiter?', tone: 'yellow', art: { a: 'bill', title: 'Stromrechnung', sub: 'Januar 2027', label: 'Preis pro kWh', value: '?' } },
      { s: 3, k: 'hook', words: 'Pflege:\nviele zahlen mehr', tone: 'red', art: { a: 'care', mode: 'hands' } },
      { s: 4, k: 'statement', text: 'Willkommen bei\nAlltag Klar', sub: 'Allgemeine Infos, keine Beratung im Einzelfall.', art: { a: 'smile' } },
      { s: 5, k: 'rows', head: 'Fünf neue Regeln seit Januar:', rows: [
        { s: 5, text: '1  Strom' }, { s: 5, text: '2  Pflege' }, { s: 5, text: '3  Kindergeld' },
        { s: 5, text: '4  Ausweis' }, { s: 5, text: '5  Zigaretten' }], art: { a: 'calendar', day: '1', month: 'JANUAR', tone: 'navy' } },
      { s: 6, k: 'statement', text: 'Betrifft es dich?', art: { a: 'person' } },
      { s: 7, k: 'statement', text: 'Was musst du tun?', art: { a: 'talk' } },
      { s: 8, k: 'hook', words: "Los geht's.", tone: 'yellow', art: { a: 'bolt' } },
    ],
  },
  {
    n: 1, title: 'Strom', chip: 'Strom', date: '1.1.', frist: 'Prüf im Januar deinen Strompreis', beats: [
      { s: 1, k: 'statement', text: 'Auf jede Kilowattstunde\nkommt Stromsteuer.', art: { a: 'bill', title: 'Stromrechnung', sub: 'Dezember 2026', label: 'Stromsteuer', value: '2,05 ct' } },
      { s: 2, k: 'change', old: '2,05 ct', now: '0,1 ct', unit: 'Stromsteuer pro kWh, seit 1. Januar 2027', pill: '−1,95 ct', tone: 'green', art: { a: 'bill', title: 'Stromrechnung', sub: 'Januar 2027', label: 'Stromsteuer', value: '0,1 ct', old: '2,05 ct' }, src: `${BR}, Haushaltsbegleitgesetz 2027` },
      { s: 4, k: 'source', id: 'strom', url: `${U}1071/01b.html`, name: 'BundesratKOMPAKT, Haushaltsbegleitgesetz 2027' },
      { s: 5, k: 'statement', text: 'Beispiel:\n2.500 kWh im Jahr', art: { a: 'meter', label: '2.500 kWh' } },
      { s: 6, k: 'rows', head: 'So rechnen wir:', rows: [{ s: 6, text: '2.500 kWh × 2,3 ct' }, { s: 6, text: '= bis zu 57,50 € im Jahr', strong: true }], art: { a: 'wallet', amount: 'bis 57,50 €' } },
      { s: 7, k: 'statement', text: 'Antrag nötig?', art: { a: 'form', label: 'Antrag' } },
      { s: 8, k: 'hook', words: 'Nein.', tone: 'yellow', art: { a: 'form', label: 'Antrag', gone: true } },
      { s: 9, k: 'card', kind: 'achtung', text: 'Erst einmal\nnur für ein Jahr.', sub: 'Die Senkung gilt ab 1. Januar 2027 und ist befristet.', art: { a: 'calendar', day: '2027', month: '1 JAHR' }, src: `${BR}, Haushaltsbegleitgesetz 2027` },
      { s: 10, k: 'statement', text: 'Die Steuer ist nur\nein Teil vom Preis.', art: { a: 'pie', label: 'Steuer' } },
      { s: 11, k: 'statement', text: 'Was musst du tun?', art: { a: 'talk' } },
      { s: 12, k: 'card', kind: 'vergiss', text: 'Lies die Post von\ndeinem Stromanbieter.', art: { a: 'mailbox' } },
      { s: 13, k: 'statement', text: 'Ist dein Preis pro kWh\ngesunken?', art: { a: 'bill', title: 'Preisinfo', sub: 'ab 1. Januar 2027', label: 'Preis pro kWh', value: '↓ ?' } },
      { s: 14, k: 'rows', head: 'Wenn nicht:', rows: [{ s: 14, text: 'Frag bei deinem Anbieter nach' }, { s: 15, text: 'Oder vergleich andere Anbieter', strong: true }], art: { a: 'compare' } },
      { s: 16, k: 'card', kind: 'vergiss', text: 'Im Januar:\nStrompreis prüfen.', sub: 'Merk dir: Die Steuer ist gesunken.', art: { a: 'calendar', day: 'JAN', month: '2027', tone: 'navy' } },
      { s: 17, k: 'hook', words: 'Gleich:\nPflege wird teurer', tone: 'red', art: { a: 'care', mode: 'hands' } },
    ],
  },
  {
    n: 2, title: 'Pflege', chip: 'Pflege', date: 'Feb.', frist: 'Im Februar die Lohnabrechnung prüfen', beats: [
      { s: 1, k: 'statement', text: 'Vom Lohn geht Geld\nan die Pflegeversicherung.', art: { a: 'payslip', label: 'Pflegeversicherung', value: '€' } },
      { s: 2, k: 'hook', words: 'Keine Kinder?', tone: 'red', art: { a: 'person', cross: true } },
      { s: 4, k: 'change', old: '4,2 %', now: '4,5 %', unit: 'Pflegebeitrag für Kinderlose, vom Brutto', pill: '+0,3 Punkte', tone: 'red', art: { a: 'person', cross: true }, src: `${BR}, Pflegereform` },
      { s: 5, k: 'source', id: 'kinderlos', url: `${U}1071/50.html`, name: 'BundesratKOMPAKT, Pflegereform' },
      { s: 6, k: 'statement', text: 'Du verdienst gut?', art: { a: 'wallet', amount: 'Gehalt' } },
      { s: 7, k: 'change', old: '6.075 €', now: '6.375 €', unit: 'Grenze für den Beitrag, im Monat', pill: '+300 €', tone: 'red', art: { a: 'stairs', steps: ['2026', '2027'], hi: 1 }, src: `${BR}, Pflegereform` },
      { s: 9, k: 'statement', text: 'Was musst du tun?', art: { a: 'talk' } },
      { s: 10, k: 'card', kind: 'vergiss', text: 'Prüf deine Lohnabrechnung\nfür Januar.', sub: 'Schau auf die Zeile Pflegeversicherung.', art: { a: 'payslip', label: 'Pflegeversicherung', value: '↑' } },
      { s: 12, k: 'statement', text: 'Pflegst du jemanden\nin deiner Familie?', art: { a: 'care', mode: 'hands' } },
      { s: 13, k: 'statement', text: 'Verhinderungspflege', sub: 'Geld für eine Vertretung', art: { a: 'care', mode: 'door' } },
      { s: 15, k: 'statement', text: 'Du bist krank\noder brauchst eine Pause.', art: { a: 'care', mode: 'rest' } },
      { s: 16, k: 'rows', head: 'Verhinderungspflege im Jahr:', rows: [{ s: 16, text: 'Bisher: bis zu 3.539 €' }, { s: 17, text: 'Ab 2027: 1.100 bis 3.000 €', strong: true }, { s: 17, text: 'je nach Pflegegrad' }], art: { a: 'bill', title: 'Verhinderungspflege', sub: 'pro Jahr', label: 'ab 2027', old: 'bis 3.539 €', value: '1.100 bis 3.000 €' }, src: `${BR}, Pflegereform` },
      { s: 17, k: 'source', id: 'verhind', url: `${U}1071/50.html`, name: 'BundesratKOMPAKT, Pflegereform' },
      { s: 18, k: 'card', kind: 'tipp', text: 'Plan deine Pausen\nfür 2027 neu.', art: { a: 'calendar', day: '2027', month: 'PAUSEN', tone: 'navy' } },
      { s: 19, k: 'statement', text: 'Und bei Pflegegrad 1?', art: { a: 'house' } },
      { s: 20, k: 'figure', value: '131 €', unit: 'im Monat: der Entlastungsbetrag', note: 'Für Pflegegrad 1, wer zu Hause lebt', art: { a: 'house' }, src: `${BR}, Pflegereform` },
      { s: 22, k: 'card', kind: 'frist', text: 'Ende Juni 2028', sub: 'Nur, wenn du schon 2026 Anspruch darauf hattest.', art: { a: 'calendar', day: '30', month: 'JUNI 2028' }, src: `${BR}, Pflegereform` },
      { s: 23, k: 'source', id: 'pg1', url: `${U}1071/50.html`, name: 'BundesratKOMPAKT, Pflegereform' },
      { s: 24, k: 'statement', text: 'Danach: die neue\nPflegebegleitung.', sub: 'Hilfe bei der Organisation von Pflege und Hilfsmitteln.', art: { a: 'care', mode: 'guide' } },
      { s: 26, k: 'statement', text: 'Pflegegrad 2 bis 5:\nder Betrag bleibt.', art: { a: 'stairs', steps: ['2', '3', '4', '5'] } },
      { s: 27, k: 'rows', head: 'Merk dir:', rows: [{ s: 27, text: 'Kinderlose zahlen mehr', strong: true }, { s: 28, text: 'Verhinderungspflege: weniger Geld' }], art: { a: 'person', cross: true } },
      { s: 29, k: 'statement', text: 'Hilft dir das Video?', art: { a: 'phone', button: 'Abonnieren', tapAt: 9999 } },
      { s: 30, k: 'hook', words: 'Abonniere\nAlltag Klar', tone: 'yellow', art: { a: 'phone', button: 'Abonnieren', tapAt: 6 } },
      { s: 33, k: 'hook', words: 'Gleich:\nKindergeld', tone: 'yellow', art: { a: 'form', label: 'Kindergeld' } },
    ],
  },
  {
    n: 3, title: 'Kindergeld\nohne Antrag', chip: 'Kindergeld', date: '2027', frist: 'In zwei Schritten im Jahr 2027', beats: [
      { s: 1, k: 'statement', text: 'Bisher: Kindergeld\nbeantragen.', art: { a: 'form', label: 'Kindergeld' } },
      { s: 2, k: 'statement', text: 'In Zukunft oft\nohne Antrag.', art: { a: 'form', label: 'Kindergeld', gone: true }, src: `${BR}, Antragsloses Kindergeld` },
      { s: 3, k: 'statement', text: 'Geld kommt, sobald dein\nKind die Steuer-ID hat.', art: { a: 'letter', label: 'Deine Steuer-ID', stamp: 'neu' } },
      { s: 4, k: 'source', id: 'kg', url: `${U}1068/04.html`, name: 'BundesratKOMPAKT, Antragsloses Kindergeld' },
      { s: 5, k: 'statement', text: 'Schritt 1:\nGeschwister', art: { a: 'stairs', steps: ['1', '2'], hi: 0 } },
      { s: 6, k: 'statement', text: 'Schon Kindergeld\nfür ein Kind?', art: { a: 'person', kids: 1 } },
      { s: 7, k: 'statement', text: 'Das nächste Kind:\nohne Antrag.', sub: 'An die Person, die schon Kindergeld bekommt.', art: { a: 'person', kids: 2 } },
      { s: 9, k: 'statement', text: 'Schritt 2:\ndas erste Kind', art: { a: 'stairs', steps: ['1', '2'], hi: 1 } },
      { s: 10, k: 'card', kind: 'achtung', text: 'Nur unter drei\nBedingungen.', art: { a: 'letter', label: 'Bedingungen', stamp: '3' }, src: `${BR}, Antragsloses Kindergeld` },
      { s: 11, k: 'rows', rows: [{ s: 11, text: 'Ein Elternteil wohnt mit dem Kind in Deutschland' }, { s: 12, text: 'Die Familienkasse kennt dein Konto' }, { s: 13, text: 'Ein Elternteil arbeitet in Deutschland' }], art: { a: 'checks', items: ['home', 'bank', 'work'] } },
      { s: 14, k: 'statement', text: 'Fehlt etwas?', sub: 'Dann kommt wie bisher ein Brief nach der Geburt.', art: { a: 'letter', label: 'Willkommen!' } },
      { s: 16, k: 'card', kind: 'vergiss', text: 'Hat die Familienkasse\ndein aktuelles Konto?', art: { a: 'card', title: 'Familienkasse', label: 'Dein Konto', value: 'IBAN' } },
      { s: 18, k: 'statement', text: 'Mehr Kindergeld?', art: { a: 'wallet', amount: '?' } },
      { s: 19, k: 'statement', text: 'Geplant, aber\nnoch nicht beschlossen.', sub: 'Stand unseres letzten Checks. Datum unten im Bild.', art: { a: 'letter', label: 'Entwurf', stamp: 'noch\noffen' }, src: `${BR}, Stellungnahme 16.10.2026` },
      { s: 21, k: 'rows', head: 'Merk dir:', rows: [{ s: 21, text: 'Zwei Schritte, kein Antrag', strong: true }], art: { a: 'stairs', steps: ['1', '2'] } },
      { s: 22, k: 'hook', words: 'Gleich:\ndein Ausweis', tone: 'yellow', art: { a: 'id', mode: 'age' } },
    ],
  },
  {
    n: 4, title: 'Ausweis\naufs Handy', chip: 'Ausweis', date: '2.1.', frist: 'Digitale Brieftasche, freiwillig', beats: [
      { s: 1, k: 'card', kind: 'hinweis', text: 'Ab 2. Januar:\ndie digitale Brieftasche', art: { a: 'calendar', day: '2', month: 'JANUAR', tone: 'navy' }, src: `${BR}, Digitale Brieftasche` },
      { s: 2, k: 'statement', text: 'Sie heißt\nEUDI-Wallet.', sub: 'Eine App für dein Handy.', art: { a: 'letter', label: 'EUDI-Wallet', stamp: 'App' } },
      { s: 4, k: 'statement', text: 'Dein Personalausweis\nim Handy.', art: { a: 'id', mode: 'phone' } },
      { s: 5, k: 'rows', head: 'Damit sollst du:', rows: [{ s: 5, text: 'dich ausweisen' }, { s: 5, text: 'dein Alter zeigen' }, { s: 6, text: 'ein Konto eröffnen' }, { s: 6, text: 'Verträge abschließen' }], art: { a: 'talk' } },
      { s: 7, k: 'source', id: 'wallet', url: `${U}1070/03.html`, name: 'BundesratKOMPAKT, Digitale Brieftasche' },
      { s: 8, k: 'statement', text: 'Ohne App geht es\nauch weiter.', art: { a: 'id', mode: 'office' } },
      { s: 9, k: 'statement', text: 'Später: Führerschein\nund Geburtsurkunde.', art: { a: 'id', mode: 'more' } },
      { s: 10, k: 'statement', text: 'Zwei neue Regeln\nbeim Ausweis.', art: { a: 'id', mode: 'age' } },
      { s: 11, k: 'figure', value: '70+', unit: 'Zuletzt mit 70 oder älter beantragt?', note: 'Dann gilt dein Ausweis unbegrenzt.', art: { a: 'id', mode: 'age' }, src: `${BR}, Digitale Brieftasche` },
      { s: 13, k: 'statement', text: 'Umzug: Adresse im\nReisepass bleibt.', art: { a: 'id', mode: 'pass' } },
      { s: 14, k: 'card', kind: 'achtung', text: 'Ummelden musst\ndu dich weiter.', art: { a: 'letter', label: 'Anmeldung', stamp: 'Pflicht' } },
      { s: 15, k: 'rows', head: 'Merk dir:', rows: [{ s: 15, text: 'Die App ist freiwillig', strong: true }], art: { a: 'id', mode: 'phone' } },
      { s: 16, k: 'hook', words: 'Gleich:\nRauchen wird teurer', tone: 'red', art: { a: 'cig' } },
    ],
  },
  {
    n: 5, title: 'Zigaretten', chip: 'Tabak', date: '1.1.', frist: 'Zigarren und Zigarillos ab 1. März', beats: [
      { s: 1, k: 'statement', text: 'Höhere Tabaksteuer\nseit 1. Januar.', art: { a: 'calendar', day: '1', month: 'JANUAR' }, src: `${BR}, Tabaksteuer` },
      { s: 2, k: 'figure', value: '14,34 ct', unit: 'Steuer pro Zigarette', note: 'plus 21,05 % vom Preis', art: { a: 'cig', price: '14,34 ct' }, src: `${BR}, Tabaksteuer` },
      { s: 3, k: 'source', id: 'tabak', url: `${U}1069/58.html`, name: 'BundesratKOMPAKT, Höhere Tabaksteuer' },
      { s: 4, k: 'statement', text: 'Auch Drehtabak\nund Liquids.', art: { a: 'cig', more: true } },
      { s: 5, k: 'card', kind: 'hinweis', text: '1. März 2027', sub: 'Zigarren, Zigarillos, Pfeifen- und Shisha-Tabak', art: { a: 'calendar', day: '1', month: 'MÄRZ' }, src: `${BR}, Tabaksteuer` },
      { s: 6, k: 'statement', text: 'Jedes Jahr mehr,\nbis 2030.', art: { a: 'stairs', steps: ['2027', '2028', '2029', '2030'] } },
      { s: 7, k: 'figure', value: '18,57 ct', unit: 'Steuer pro Zigarette im Jahr 2030', art: { a: 'stairs', steps: ['2027', '2028', '2029', '2030'], hi: 3 }, src: `${BR}, Tabaksteuer` },
      { s: 8, k: 'figure', value: 'etwa 12 €', unit: 'pro Packung im Jahr 2030', note: 'Knapp 4 € mehr als im Herbst 2026', art: { a: 'cig', price: '12 €' }, src: `${BR}, Tabaksteuer` },
      { s: 10, k: 'rows', head: 'Merk dir:', rows: [{ s: 10, text: 'Rauchen wird jedes Jahr teurer', strong: true }], art: { a: 'wallet', amount: 'teurer' } },
    ],
  },
  {
    n: 6, title: 'Schon beschlossen\nfür 2028', chip: 'Ausblick', date: '2028', frist: 'Drei Dinge, die jetzt schon feststehen', beats: [
      { s: 1, k: 'statement', text: 'Drei Dinge für 2028\nstehen schon fest.', art: { a: 'calendar', day: '2028', month: 'BESCHLOSSEN', tone: 'navy' } },
      { s: 2, k: 'statement', text: 'Erstens: Minijob', sub: 'Ab 1. Januar 2028 Beitrag zur Pflegeversicherung', art: { a: 'calendar', day: '1', month: 'JANUAR 2028', tone: 'navy' }, src: `${BR}, Pflegereform` },
      { s: 3, k: 'figure', value: '3,6 %', unit: 'Pflegebeitrag im Minijob ab 2028', note: 'Im Privathaushalt 1,5 %', art: { a: 'payslip', label: 'Pflege', value: '3,6 %', sub: 'Minijob, Januar 2028' }, src: `${BR}, Pflegereform` },
      { s: 5, k: 'statement', text: 'Zweitens: Die kostenlose\nFamilienversicherung\nwird kleiner.', art: { a: 'umbrella', shrink: true } },
      { s: 6, k: 'rows', head: 'In der Pflege bleibt sie kostenlos für:', rows: [{ s: 6, text: 'Kinder' }, { s: 7, text: 'Eltern von Kindern unter 12 oder mit Behinderung' }, { s: 8, text: 'Menschen mit pflegebedürftigen Angehörigen' }, { s: 9, text: 'Menschen im Rentenalter' }], art: { a: 'umbrella' } },
      { s: 10, k: 'figure', value: '0,52 %', unit: 'Zuschlag für andere Ehepartner', note: 'Ab 1. Januar 2028', art: { a: 'umbrella', shrink: true }, src: `${BR}, Pflegereform` },
      { s: 11, k: 'statement', text: 'Drittens: eine Steuer\nauf süße Getränke.', art: { a: 'bottle', label: 'Limo' } },
      { s: 12, k: 'figure', value: '5 g', unit: 'Zucker pro 100 ml: ab hier gilt die Steuer', art: { a: 'bottle', label: '5 g / 100 ml' }, src: `${BR}, Haushaltsbegleitgesetz 2027` },
      { s: 13, k: 'rows', head: 'Je nach Zucker, pro Liter:', rows: [{ s: 13, text: '25 Cent' }, { s: 13, text: '30 Cent' }, { s: 13, text: '35 Cent', strong: true }], art: { a: 'stairs', steps: ['25 ct', '30 ct', '35 ct'] } },
      { s: 14, k: 'statement', text: 'Nicht betroffen:\nMilch, reiner Saft,\nSüßstoff-Getränke.', art: { a: 'drinks' } },
      { s: 15, k: 'statement', text: 'Mehr dazu,\nwenn es so weit ist.', art: { a: 'calendar', day: '2028', month: 'BALD MEHR', tone: 'navy' } },
    ],
  },
  {
    n: 7, title: 'Schluss', beats: [
      { s: 0, k: 'close' },
    ],
  },
];
