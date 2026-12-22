// What is on screen, chapter by chapter. Every beat starts on a sentence (index into NN-timing.json)
// and holds until the next beat. Every number here is in brands/alltag-klar/videos/fuehrerschein-2027/facts.md.
// Video: "Führerschein umtauschen: Frist 19. Januar 2027".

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

export const CHECKED = 'Stand 21.12.2026';
const FEV = 'Fahrerlaubnis-Verordnung, Anlage 8e';
const BMV = 'Bundesverkehrsministerium, FAQ Umtausch';
const BMVD = 'Bundesverkehrsministerium, Digitaler Führerschein';

export const CHAPTERS: Chapter[] = [
  {
    n: 0, title: 'Führerschein umtauschen', beats: [
      { s: 0, k: 'hook', words: 'Nach dem\n19. Januar 2027', key: '19. Januar 2027', say: '19', art: { a: 'licence', mode: 'front' } },
      { s: 0, on: 'ist', k: 'hook', words: 'Führerschein\nungültig?', bg: 'danger', art: { a: 'licence', mode: 'invalid' } },
      { s: 1, k: 'hook', words: 'Karten von\n2002 bis 2004', tone: 'white', art: { a: 'licence', mode: 'field' } },
      { s: 2, k: 'hook', words: 'Vorher\numtauschen', tone: 'white', bg: 'solution', art: { a: 'licence', mode: 'swap' } },
      { s: 3, k: 'statement', text: 'Willkommen bei\nAlltag Klar', sub: 'Allgemeine Infos, keine Beratung im Einzelfall.', art: { a: 'smile' } },
      { s: 4, k: 'statement', text: 'Betrifft es dich?', key: 'dich', art: { a: 'person' } },
      { s: 5, k: 'statement', text: 'Was musst du\nmitbringen?', key: 'mitbringen', art: { a: 'docs', n: 2 } },
      { s: 6, k: 'statement', text: 'Was kostet es?', key: 'kostet', art: { a: 'wallet', amount: '?' } },
      { s: 7, k: 'hook', words: "Los geht's.", tone: 'yellow', art: { a: 'car' } },
    ],
  },
  {
    n: 1, title: 'Betrifft es\ndich?', chip: 'Wer?', date: '19.1.', frist: 'Schau auf deine Karte', cardArt: { a: 'talk' }, beats: [
      { s: 1, k: 'statement', text: 'Schau auf die\nVorderseite.', key: 'Vorderseite', art: { a: 'licence', mode: 'front' } },
      { s: 2, k: 'statement', text: 'Dort steht das\nAusstellungsdatum.', key: 'Ausstellungsdatum', art: { a: 'licence', mode: 'field' } },
      { s: 3, k: 'statement', text: 'Steht dort\n2002, 2003 oder 2004?', art: { a: 'calendar', day: '?', month: 'AUSGESTELLT' } },
      { s: 4, k: 'card', kind: 'frist', text: '19. Januar 2027', sub: 'Für Kartenführerscheine von 2002 bis 2004', art: { a: 'licence', mode: 'swap' }, src: FEV },
      { s: 5, k: 'statement', text: 'Alter Führerschein\naus Papier?', key: 'Papier', art: { a: 'licence', mode: 'paper' } },
      { s: 6, k: 'statement', text: 'Deine Frist war\nschon früher.', key: 'früher', art: { a: 'calendar', day: '!', month: 'VORBEI', cross: true } },
      { s: 7, k: 'statement', text: 'Vor 1953 geboren?', key: '1953', art: { a: 'person' } },
      { s: 8, k: 'figure', value: '2033', unit: 'so lange hast du dann Zeit', art: { a: 'car' }, src: FEV },
      { s: 9, k: 'statement', text: 'Karte von\n1999 bis 2001?', art: { a: 'licence', mode: 'front' } },
      { s: 10, k: 'card', kind: 'achtung', text: 'Frist schon\nvorbei.', bg: 'danger', art: { a: 'licence', mode: 'invalid' }, src: FEV },
      { s: 11, k: 'statement', text: 'Was heißt das?', bg: 'danger', key: 'das', art: { a: 'talk' } },
      { s: 12, k: 'statement', text: 'So schnell wie\nmöglich umtauschen.', bg: 'danger', key: 'möglich', art: { a: 'licence', mode: 'swap' } },
      { s: 13, k: 'source', id: 'frist', url: 'gesetze-im-internet.de/fev_2010/anlage_8e.html', name: 'Fahrerlaubnis-Verordnung, Anlage 8e' },
      { s: 14, k: 'statement', text: 'Das Datum auf der\nKarte entscheidet.', art: { a: 'licence', mode: 'field' } },
    ],
  },
  {
    n: 2, title: 'Was passiert\nnach der Frist?', chip: 'Frist', date: '!', frist: 'Deine Fahrerlaubnis bleibt', bg: 'solution', cardArt: { a: 'calendar', day: '?', month: 'UND DANN' }, beats: [
      { s: 1, k: 'statement', text: 'Danach ist die\nalte Karte ungültig.', bg: 'danger', art: { a: 'licence', mode: 'invalid' } },
      { s: 2, k: 'statement', text: 'Deine Fahrerlaubnis\nbleibt.', key: 'bleibt', art: { a: 'car' }, src: BMV },
      { s: 3, k: 'source', id: 'bleibt', url: 'bmv.de, Führerschein-Umtausch', name: 'Bundesverkehrsministerium, Führerschein-Umtausch' },
      { s: 4, k: 'statement', text: 'Keine neue Prüfung.', key: 'Prüfung', art: { a: 'nogo', what: 'exam' } },
      { s: 5, k: 'statement', text: 'Keine Untersuchung\nbeim Arzt.', key: 'Arzt', art: { a: 'nogo', what: 'doctor' } },
      { s: 6, k: 'statement', text: 'Nur eine neue Karte.', key: 'Karte', say: 'Kart', art: { a: 'licence', mode: 'swap' } },
      { s: 7, k: 'card', kind: 'achtung', text: 'Kein gültiger\nFührerschein dabei.', sub: 'Wenn dich jemand kontrolliert.', bg: 'danger', art: { a: 'police' } },
      { s: 8, k: 'card', kind: 'tipp', text: 'Warte nicht bis\nzum letzten Tag.', bg: 'danger', art: { a: 'calendar', day: '!', month: 'FRÜH DRAN', tone: 'navy' } },
      { s: 9, k: 'statement', text: 'Kennst du jemanden\nmit so einer Karte?', bg: 'normal', key: 'jemanden', art: { a: 'person', kids: 1 } },
      { s: 10, k: 'hook', words: 'Schick das\nVideo weiter', tone: 'white', bg: 'normal', art: { a: 'post' } },
      { s: 11, k: 'hook', words: 'Abonniere\nAlltag Klar', tone: 'white', bg: 'normal', art: { a: 'phone', button: 'Abonnieren', tapAt: 14 } },
    ],
  },
  {
    n: 3, title: 'So tauschst\ndu um', chip: 'Umtausch', date: 'Amt', frist: 'Drei Dinge brauchst du dafür', bg: 'solution', cardArt: { a: 'licence', mode: 'swap' }, beats: [
      { s: 1, k: 'statement', text: 'Zur Führerscheinstelle.', sub: 'In deiner Stadt oder deinem Landkreis.', art: { a: 'office', label: 'Amt' } },
      { s: 2, k: 'statement', text: 'Manchmal auch\nim Bürgeramt.', key: 'Bürgeramt', art: { a: 'id', mode: 'office' }, src: BMV },
      { s: 3, k: 'card', kind: 'tipp', text: 'Mach vorher\neinen Termin.', art: { a: 'calendar', day: '9:30', month: 'MONTAG', tone: 'navy' } },
      { s: 4, k: 'statement', text: 'Geht es online?', key: 'online', art: { a: 'phone', button: 'Online-Antrag', tapAt: 9999 } },
      { s: 5, k: 'statement', text: 'Das ist\nüberall anders.', key: 'überall', art: { a: 'stairs', steps: ['', '', ''], hi: 1 }, src: BMV },
      { s: 6, k: 'statement', text: 'Frag bei deiner\nFührerscheinstelle.', key: 'Führerscheinstelle', art: { a: 'talk' } },
      { s: 7, k: 'statement', text: 'Was musst du\nmitbringen?', key: 'mitbringen', art: { a: 'letter', label: 'Checkliste' } },
      { s: 8, k: 'statement', text: '1. Personalausweis\noder Reisepass', art: { a: 'docs', n: 1 }, src: BMV },
      { s: 9, k: 'statement', text: '2. Aktuelles\nbiometrisches Foto', key: 'Foto', art: { a: 'docs', n: 2 }, src: BMV },
      { s: 10, k: 'statement', text: '3. Alter Führerschein\nim Original', key: 'Original', art: { a: 'docs', n: 3 }, src: BMV },
      { s: 11, k: 'source', id: 'unterlagen', url: 'bmv.de, Führerschein-Umtausch', name: 'Bundesverkehrsministerium, Führerschein-Umtausch' },
    ],
  },
  {
    n: 4, title: 'Was kostet es?', chip: 'Kosten', date: '€', frist: 'Gebühr und Versand', bg: 'solution', cardArt: { a: 'wallet', amount: '?' }, beats: [
      { s: 1, k: 'figure', value: '25,50 €', unit: 'Gebühr', art: { a: 'bill', title: 'Rechnung', label: 'Umtausch', value: '€' }, src: BMV },
      { s: 2, k: 'figure', value: '+ 1 €', unit: 'kommt dazu', art: { a: 'wallet', amount: 'Amt' }, src: BMV },
      { s: 3, k: 'figure', value: '26,50 €', unit: 'zusammen', art: { a: 'office', label: 'Kasse' }, src: BMV },
      { s: 4, k: 'statement', text: 'Karte per Post\nnach Hause?', art: { a: 'post' } },
      { s: 5, k: 'figure', value: '+ 6,50 €', unit: 'für den Direktversand', art: { a: 'letter', label: 'Bundesdruckerei' }, src: BMV },
      { s: 6, k: 'figure', value: '15 Jahre', unit: 'gilt dein neuer Führerschein', art: { a: 'calendar', day: '✓', month: 'GÜLTIG', tone: 'navy' }, src: BMV },
      { s: 7, k: 'statement', text: 'Danach wieder\neine neue Karte.', key: 'neue', art: { a: 'licence', mode: 'swap' } },
      { s: 8, k: 'statement', text: 'Und der alte\nFührerschein?', key: 'alte', say: 'alten', art: { a: 'licence', mode: 'front' } },
      { s: 9, k: 'statement', text: 'Den darfst du\nbehalten.', key: 'behalten', art: { a: 'smile' }, src: BMV },
      { s: 10, k: 'statement', text: 'Das Amt macht ihn\nvorher ungültig.', art: { a: 'licence', mode: 'punched' }, src: BMV },
    ],
  },
  {
    n: 5, title: 'Führerschein\naufs Handy', chip: 'Handy', date: 'App', frist: 'Gut zu wissen', cardArt: { a: 'licence', mode: 'front' }, beats: [
      { s: 1, k: 'statement', text: 'In der i-Kfz-App', sub: 'vom Kraftfahrt-Bundesamt', art: { a: 'licence', mode: 'phone' }, src: BMVD },
      { s: 2, k: 'figure', value: '0 €', unit: 'kostet der Digitale Führerschein', art: { a: 'smile' }, src: BMVD },
      { s: 3, k: 'statement', text: 'Gilt nur\nin Deutschland.', key: 'Deutschland', art: { a: 'car' } },
      { s: 4, k: 'statement', text: 'Immer dabei:\nAusweis oder Pass.', art: { a: 'docs', n: 1 } },
      { s: 5, k: 'card', kind: 'achtung', text: 'Die App ersetzt\nden Umtausch nicht.', bg: 'danger', art: { a: 'licence', mode: 'invalid' }, src: BMVD },
      { s: 6, k: 'source', id: 'digital', url: 'bmv.de, Digitaler Führerschein', name: 'Bundesverkehrsministerium, Digitaler Führerschein' },
    ],
  },
  {
    n: 6, title: 'Schluss', beats: [
      { s: 0, k: 'close' },
    ],
  },
];
