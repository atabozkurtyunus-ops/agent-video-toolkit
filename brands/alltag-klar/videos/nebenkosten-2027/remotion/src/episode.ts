// What is on screen, chapter by chapter. Every beat starts on a sentence (index into NN-timing.json)
// and holds until the next beat. Every number here is in brands/alltag-klar/videos/nebenkosten-2027/facts.md.
// Video: "Nebenkostenabrechnung prüfen".

import { Art } from './art';
// bg: ground by story. on: start on this spoken word instead of the sentence. key: word that jumps when spoken
// (say: how it is spoken, if different).
type Extra = { art?: Art; src?: string; bg?: 'normal' | 'danger' | 'solution'; on?: string; key?: string; say?: string };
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
  bg?: 'normal' | 'danger' | 'solution';
  cardArt?: Art;        // picture on the chapter card
  frist?: string;       // under the title on the chapter card
  beats: Beat[];
};

export const CHECKED = 'Stand 22.12.2026';
const VZ = 'Verbraucherzentrale';
const BGB = 'BGB § 556';
const BETR = 'Betriebskostenverordnung § 1';
const HKV = 'Heizkostenverordnung § 7';
const CO2 = 'CO2-Kostenaufteilungsgesetz § 7';
const STG = 'Einkommensteuergesetz § 35a';
const nk = (m: Extract<Art, { a: 'nk' }>['m']): Art => ({ a: 'nk', m });

export const CHAPTERS: Chapter[] = [
  {
    n: 0, title: 'Nebenkostenabrechnung prüfen', beats: [
      { s: 0, k: 'hook', words: 'Abrechnung\nfür 2025', key: '2025', say: '2025', art: nk('sheet') },
      { s: 0, on: 'erst', k: 'hook', words: 'Kommt sie\nerst jetzt?', bg: 'danger', art: nk('late') },
      { s: 0, on: 'meistens', k: 'hook', words: 'Meistens nichts\nnachzahlen', key: 'nichts', bg: 'solution', tone: 'white', art: nk('strike') },
      { s: 1, k: 'card', kind: 'frist', text: '31.12.2026', bg: 'solution', art: nk('glass'), src: BGB },
      { s: 2, k: 'statement', text: 'Willkommen bei\nAlltag Klar', sub: 'Allgemeine Infos, keine Beratung im Einzelfall.', art: { a: 'smile' } },
      { s: 3, k: 'statement', text: 'Hol deine\nAbrechnung.', art: { a: 'letter', label: 'Nebenkosten' } },
      { s: 4, k: 'statement', text: 'Wir prüfen sie\nzusammen.', key: 'zusammen', art: nk('steps') },
      { s: 5, k: 'statement', text: 'Am Ende:\nSteuern sparen', key: 'Steuern', art: nk('tax') },
      { s: 6, k: 'hook', words: "Los geht's.", tone: 'yellow', art: nk('magnify') },
    ],
  },
  {
    n: 1, title: 'Kam der Brief\nrechtzeitig?', chip: 'Datum', date: '1', frist: 'Schau auf das Datum', cardArt: nk('late'), beats: [
      { s: 1, k: 'statement', text: 'Such den\nAbrechnungszeitraum.', key: 'Abrechnungszeitraum', art: nk('magnify') },
      { s: 2, k: 'statement', text: 'Oft ist das\nein ganzes Jahr.', key: 'ganzes', art: nk('year') },
      { s: 3, k: 'figure', value: '12 Monate', unit: 'hat dein Vermieter danach Zeit', art: nk('twelve'), src: BGB },
      { s: 4, k: 'statement', text: 'Dann muss sie\nbei dir sein.', key: 'dir', art: nk('finish') },
      { s: 5, k: 'statement', text: 'Kommt sie später?', key: 'später', bg: 'solution', art: nk('late') },
      { s: 6, k: 'statement', text: 'Meistens keine\nNachzahlung.', bg: 'solution', art: nk('stop'), src: BGB },
      { s: 7, k: 'card', kind: 'achtung', text: 'Es gibt\nAusnahmen.', bg: 'danger', art: { a: 'talk' } },
      { s: 8, k: 'statement', text: 'Der Vermieter kann\nnichts dafür.', bg: 'danger', art: nk('excuse'), src: BGB },
      { s: 9, k: 'statement', text: 'Zu viel bezahlt?', key: 'viel', bg: 'solution', art: { a: 'wallet', amount: '€ € €' } },
      { s: 10, k: 'statement', text: 'Dein Guthaben\nbekommst du trotzdem.', key: 'Guthaben', bg: 'solution', art: nk('back'), src: VZ },
      { s: 11, k: 'card', kind: 'tipp', text: 'Schreib das Datum\nauf den Brief.', bg: 'solution', art: nk('dateit') },
    ],
  },
  {
    n: 2, title: 'Stimmen deine\nZahlen?', chip: 'Zahlen', date: '2', frist: 'Rechne einmal nach', cardArt: nk('sum'), beats: [
      { s: 1, k: 'statement', text: 'Du zahlst\nim Voraus.', key: 'Voraus', art: nk('coins') },
      { s: 2, k: 'statement', text: 'Rechne das Jahr\nzusammen.', key: 'zusammen', art: nk('sum') },
      { s: 3, k: 'statement', text: 'Steht dieselbe Summe\nin der Abrechnung?', key: 'Summe', art: nk('match'), src: VZ },
      { s: 4, k: 'statement', text: 'Wie groß ist\ndeine Wohnung?', art: nk('plan') },
      { s: 5, k: 'statement', text: 'Vergleich mit dem\nMietvertrag.', key: 'Mietvertrag', art: nk('contract'), src: VZ },
      { s: 6, k: 'statement', text: 'Bist du\numgezogen?', key: 'umgezogen', art: nk('move') },
      { s: 7, k: 'statement', text: 'Du zahlst nur\nfür deine Zeit.', key: 'nur', art: nk('moveline'), src: VZ },
      { s: 8, k: 'statement', text: 'Steht eine\nWohnung leer?', key: 'leer', bg: 'danger', art: nk('empty') },
      { s: 9, k: 'statement', text: 'Das zahlen nicht\ndie anderen Mieter.', bg: 'danger', art: nk('emptyno'), src: VZ },
    ],
  },
  {
    n: 3, title: 'Was darf nicht\ndrinstehen?', chip: 'Verboten', date: '3', frist: 'Drei Posten', bg: 'danger', cardArt: nk('pen'), beats: [
      { s: 1, k: 'statement', text: '1. Reparaturen', key: 'Reparaturen', art: nk('tools') },
      { s: 2, k: 'statement', text: 'Heizung kaputt?', key: 'kaputt', art: nk('broken') },
      { s: 3, k: 'statement', text: 'Das zahlt\ndein Vermieter.', art: nk('pays'), src: BETR },
      { s: 4, k: 'statement', text: 'Die Wartung\nzahlst du oft mit.', art: nk('service'), src: VZ },
      { s: 5, k: 'statement', text: '2. Verwaltung', key: 'Verwaltung', art: nk('folder') },
      { s: 6, k: 'statement', text: 'Die bezahlt\nder Vermieter selbst.', art: nk('office'), src: BETR },
      { s: 7, k: 'statement', text: '3. Kabelfernsehen', key: 'Kabelfernsehen', art: nk('tv') },
      { s: 8, k: 'statement', text: 'Seit Juli 2024\nnicht mehr erlaubt.', key: 'Juli 2024', say: 'Juli', art: nk('unplug'), src: VZ },
      { s: 9, k: 'statement', text: 'So einen Posten\ngefunden?', key: 'gefunden', say: 'Posten', bg: 'normal', art: nk('pen') },
      { s: 10, k: 'statement', text: 'Streich ihn an.', key: 'Streich', say: 'streich', bg: 'normal', art: nk('penline') },
    ],
  },
  {
    n: 4, title: 'Die\nHeizkosten', chip: 'Heizung', date: '4', frist: 'Verbrauch und CO2', cardArt: nk('radiator'), beats: [
      { s: 1, k: 'statement', text: 'Oft der größte\nPosten.', key: 'größte', say: 'meiste', art: nk('radiator') },
      { s: 2, k: 'statement', text: 'Mindestens die Hälfte\nnach Verbrauch.', key: 'Hälfte', art: nk('half'), src: HKV },
      { s: 3, k: 'statement', text: 'Der Rest nach\nWohnungsgröße.', key: 'Rest', art: nk('rest'), src: HKV },
      { s: 4, k: 'statement', text: 'Öl oder Gas\nim Haus?', art: nk('fuel') },
      { s: 5, k: 'statement', text: 'Such das Wort\nCO2-Kosten.', art: nk('co2') },
      { s: 6, k: 'statement', text: 'Einen Teil zahlt oft\ndein Vermieter.', key: 'Teil', bg: 'solution', art: nk('scale'), src: VZ },
      { s: 7, k: 'statement', text: 'Schlecht gedämmt:\nEr zahlt mehr.', key: 'mehr', bg: 'solution', art: nk('scaleold'), src: VZ },
      { s: 8, k: 'statement', text: 'Fehlt die\nAufteilung ganz?', key: 'Fehlt', bg: 'solution', art: nk('missing') },
      { s: 9, k: 'figure', value: '3 %', unit: 'darfst du von deinem Anteil\nan den Heizkosten abziehen', bg: 'solution', art: nk('three'), src: CO2 },
      { s: 10, k: 'statement', text: 'Wohnt deine Familie\nzur Miete?', key: 'Miete', bg: 'normal', art: nk('family') },
      { s: 11, k: 'hook', words: 'Schick das\nVideo weiter', tone: 'white', bg: 'normal', art: { a: 'post' } },
      { s: 12, k: 'hook', words: 'Abonniere\nAlltag Klar', tone: 'white', bg: 'normal', art: { a: 'phone', button: 'Abonnieren', tapAt: 14 } },
    ],
  },
  {
    n: 5, title: 'Fehler gefunden:\nWas jetzt?', chip: 'Widerspruch', date: '5', frist: 'Schritt für Schritt', bg: 'solution', cardArt: nk('point'), beats: [
      { s: 1, k: 'statement', text: 'Du darfst die\nBelege ansehen.', key: 'Belege', art: nk('papers'), src: VZ },
      { s: 2, k: 'statement', text: 'Bitte schriftlich\num einen Termin.', key: 'schriftlich', art: nk('ask') },
      { s: 3, k: 'statement', text: 'Schreib einen\nWiderspruch.', key: 'Widerspruch', art: { a: 'letter', label: 'An den Vermieter' } },
      { s: 4, k: 'statement', text: 'Sag genau,\nwas falsch ist.', key: 'genau', art: nk('point') },
      { s: 5, k: 'figure', value: '12 Monate', unit: 'hast du dafür Zeit', art: nk('glass'), src: BGB },
      { s: 6, k: 'card', kind: 'achtung', text: 'Warte nicht\nso lange.', bg: 'danger', art: { a: 'calendar', day: '!', month: 'BALD' } },
      { s: 7, k: 'statement', text: 'Zahlen musst du oft\nnach einem Monat.', bg: 'danger', art: nk('month'), src: VZ },
      { s: 8, k: 'statement', text: 'Im schlimmsten Fall:\nWohnung weg.', bg: 'danger', art: nk('key'), src: VZ },
      { s: 9, k: 'statement', text: 'Zahlen, aber\nmit diesem Satz.', key: 'Satz', say: 'Vorbehalt', art: nk('transfer'), src: VZ },
      { s: 10, k: 'statement', text: 'Bist du unsicher?', key: 'unsicher', art: { a: 'talk' } },
      { s: 11, k: 'statement', text: 'Verbraucherzentrale\noder Mieterverein', key: 'Mieterverein', art: nk('desk') },
      { s: 12, k: 'statement', text: 'Musterbriefe in der\nBeschreibung', key: 'Musterbriefe', art: nk('template') },
    ],
  },
  {
    n: 6, title: 'Steuern\nsparen', chip: 'Bonus', date: '+', frist: 'Auch wenn alles stimmt', bg: 'solution', cardArt: nk('tax'), beats: [
      { s: 1, k: 'statement', text: 'Wirf sie\nnicht weg.', key: 'nicht', art: nk('bin') },
      { s: 2, k: 'statement', text: 'Damit kannst du\nSteuern sparen.', key: 'Steuern', art: nk('tax'), src: STG },
      { s: 3, k: 'statement', text: 'Zum Beispiel:\nTreppe, Hausmeister,\nGarten', key: 'Hausmeister', art: nk('helpers') },
      { s: 4, k: 'statement', text: 'Meistens zählt\nnur die Arbeit.', key: 'Arbeit', art: nk('work'), src: STG },
      { s: 5, k: 'statement', text: 'Bitte um eine\nBescheinigung.', key: 'Bescheinigung', art: nk('cert') },
      { s: 6, k: 'statement', text: 'Dann in die\nSteuererklärung.', key: 'Steuererklärung', art: nk('taxform') },
    ],
  },
  { n: 7, title: 'Schluss', beats: [{ s: 0, k: 'close' }] },
];
