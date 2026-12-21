// What is on screen, chapter by chapter. Every beat starts on a sentence (index into NN-timing.json)
// and holds until the next beat. Every number here is in brands/alltag-klar/videos/fuehrerschein-2027/facts.md.
// Video: "Führerschein umtauschen: Frist 19. Januar 2027".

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

export const CHECKED = 'Stand 21.12.2026';
const FEV = 'Fahrerlaubnis-Verordnung, Anlage 8e';
const BMV = 'Bundesverkehrsministerium, FAQ Umtausch';
const BMVD = 'Bundesverkehrsministerium, Digitaler Führerschein';

export const CHAPTERS: Chapter[] = [
  {
    n: 0, title: 'Führerschein umtauschen', beats: [
      { s: 0, k: 'hook', words: 'Führerschein von\n2002 bis 2004?', tone: 'yellow', art: { a: 'licence', mode: 'front' } },
      { s: 1, k: 'hook', words: 'Umtauschen bis\n19. Januar 2027', tone: 'white', art: { a: 'licence', mode: 'swap' } },
      { s: 2, k: 'hook', words: 'Danach nicht\nmehr gültig', tone: 'red', art: { a: 'licence', mode: 'invalid' } },
      { s: 3, k: 'statement', text: 'Willkommen bei\nAlltag Klar', sub: 'Allgemeine Infos, keine Beratung im Einzelfall.', art: { a: 'smile' } },
      { s: 4, k: 'rows', head: 'In diesem Video:', rows: [{ s: 4, text: 'Betrifft es dich?' }, { s: 5, text: 'Was musst du mitbringen?' }, { s: 6, text: 'Was kostet es?' }], art: { a: 'talk' } },
      { s: 7, k: 'hook', words: "Los geht's.", tone: 'yellow', art: { a: 'car' } },
    ],
  },
  {
    n: 1, title: 'Betrifft es dich?', chip: 'Wer?', date: '19.1.', frist: 'Schau auf die Vorderseite', beats: [
      { s: 1, k: 'statement', text: 'Schau auf die\nVorderseite.', art: { a: 'licence', mode: 'front' } },
      { s: 2, k: 'statement', text: 'Dort steht das\nAusstellungsdatum.', art: { a: 'licence', mode: 'field' } },
      { s: 3, k: 'statement', text: 'Steht dort\n2002, 2003 oder 2004?', art: { a: 'calendar', day: '?', month: 'AUSGESTELLT', tone: 'navy' } },
      { s: 4, k: 'card', kind: 'frist', text: '19. Januar 2027', sub: 'Für Kartenführerscheine von 2002 bis 2004', art: { a: 'licence', mode: 'swap' }, src: FEV },
      { s: 5, k: 'statement', text: 'Alter Führerschein\naus Papier?', art: { a: 'licence', mode: 'paper' } },
      { s: 6, k: 'statement', text: 'Deine Frist war\nschon früher.', art: { a: 'calendar', day: '!', month: 'VORBEI', cross: true } },
      { s: 7, k: 'statement', text: 'Vor 1953 geboren?', art: { a: 'person' } },
      { s: 8, k: 'figure', value: '2033', unit: 'so lange hast du dann Zeit', art: { a: 'car' }, src: FEV },
      { s: 9, k: 'statement', text: 'Karte von\n1999 bis 2001?', art: { a: 'licence', mode: 'front' } },
      { s: 10, k: 'card', kind: 'achtung', text: 'Frist schon vorbei.', sub: 'Tausch sie so schnell wie möglich um.', art: { a: 'licence', mode: 'invalid' }, src: FEV },
      { s: 13, k: 'source', id: 'frist', url: 'gesetze-im-internet.de/fev_2010/anlage_8e.html', name: 'Fahrerlaubnis-Verordnung, Anlage 8e' },
      { s: 14, k: 'rows', head: 'Merk dir:', rows: [{ s: 14, text: 'Ausstellungsdatum prüfen', strong: true }], art: { a: 'licence', mode: 'field' } },
    ],
  },
  {
    n: 2, title: 'Was passiert\nnach der Frist?', chip: 'Frist', date: '!', frist: 'Deine Fahrerlaubnis bleibt', beats: [
      { s: 1, k: 'statement', text: 'Danach ist die\nalte Karte ungültig.', art: { a: 'licence', mode: 'invalid' } },
      { s: 2, k: 'statement', text: 'Deine Fahrerlaubnis\nbleibt.', art: { a: 'car' }, src: BMV },
      { s: 3, k: 'source', id: 'bleibt', url: 'bmv.de/SharedDocs/DE/Artikel/StV/Strassenverkehr/faq-fuehrerschein-umtausch.html', name: 'Bundesverkehrsministerium, FAQ Führerschein-Umtausch' },
      { s: 4, k: 'statement', text: 'Keine neue Prüfung.', art: { a: 'nogo', what: 'exam' } },
      { s: 5, k: 'statement', text: 'Keine Untersuchung\nbeim Arzt.', art: { a: 'nogo', what: 'doctor' } },
      { s: 6, k: 'statement', text: 'Nur eine neue Karte.', art: { a: 'licence', mode: 'swap' } },
      { s: 7, k: 'card', kind: 'achtung', text: 'Bei einer Kontrolle:\nkein gültiger Führerschein.', art: { a: 'police' } },
      { s: 8, k: 'card', kind: 'tipp', text: 'Warte nicht bis\nzum letzten Tag.', art: { a: 'calendar', day: '!', month: 'FRÜH DRAN', tone: 'navy' } },
      { s: 9, k: 'statement', text: 'Kennst du jemanden\nmit so einer Karte?', art: { a: 'talk' } },
      { s: 10, k: 'hook', words: 'Schick das\nVideo weiter', tone: 'yellow', art: { a: 'post' } },
      { s: 11, k: 'hook', words: 'Abonniere\nAlltag Klar', tone: 'yellow', art: { a: 'phone', button: 'Abonnieren', tapAt: 8 } },
    ],
  },
  {
    n: 3, title: 'So tauschst\ndu um', chip: 'Umtausch', date: 'Amt', frist: 'Ausweis, Foto, alter Führerschein', beats: [
      { s: 1, k: 'statement', text: 'Zur Führerscheinstelle.', sub: 'In deiner Stadt oder deinem Landkreis.', art: { a: 'office', label: 'Amt' } },
      { s: 2, k: 'statement', text: 'Manchmal auch\nim Bürgeramt.', art: { a: 'id', mode: 'office' }, src: BMV },
      { s: 3, k: 'card', kind: 'tipp', text: 'Mach vorher\neinen Termin.', art: { a: 'calendar', day: '9:30', month: 'MONTAG', tone: 'navy' } },
      { s: 4, k: 'statement', text: 'Geht es online?', art: { a: 'phone', button: 'Online-Antrag', tapAt: 9999 } },
      { s: 5, k: 'statement', text: 'Das ist überall anders.', sub: 'Frag bei deiner Führerscheinstelle nach.', art: { a: 'talk' }, src: BMV },
      { s: 7, k: 'rows', head: 'Was musst du mitbringen?', rows: [{ s: 8, text: 'Personalausweis oder Reisepass' }, { s: 9, text: 'Aktuelles biometrisches Foto' }, { s: 10, text: 'Alter Führerschein im Original', strong: true }], art: { a: 'letter', label: 'Checkliste' } },
      { s: 11, k: 'source', id: 'unterlagen', url: 'bmv.de/SharedDocs/DE/Artikel/StV/Strassenverkehr/faq-fuehrerschein-umtausch.html', name: 'Bundesverkehrsministerium, FAQ Führerschein-Umtausch' },
    ],
  },
  {
    n: 4, title: 'Was kostet es?', chip: 'Kosten', date: '€', frist: 'Gebühr und Versand', beats: [
      { s: 1, k: 'rows', head: 'Gebühren beim Amt:', rows: [{ s: 1, text: '25,50 €' }, { s: 2, text: '+ 1,00 €' }], art: { a: 'wallet', amount: 'Amt' }, src: BMV },
      { s: 3, k: 'source', id: 'gebuehr', url: 'bmv.de/SharedDocs/DE/Artikel/StV/Strassenverkehr/faq-fuehrerschein-umtausch.html', name: 'Bundesverkehrsministerium, FAQ Führerschein-Umtausch' },
      { s: 4, k: 'statement', text: 'Karte per Post\nnach Hause?', art: { a: 'post' } },
      { s: 5, k: 'figure', value: '+ 6,50 €', unit: 'für den Direktversand', art: { a: 'letter', label: 'Bundesdruckerei' }, src: BMV },
      { s: 6, k: 'statement', text: 'Die neue Karte gilt\n15 Jahre.', art: { a: 'licence', mode: 'swap' }, src: BMV },
      { s: 8, k: 'statement', text: 'Und der alte\nFührerschein?', art: { a: 'licence', mode: 'front' } },
      { s: 9, k: 'statement', text: 'Den darfst du\nbehalten.', sub: 'Das Amt macht ihn vorher ungültig.', art: { a: 'licence', mode: 'punched' }, src: BMV },
    ],
  },
  {
    n: 5, title: 'Führerschein\naufs Handy', chip: 'Handy', date: 'App', frist: 'Gut zu wissen', beats: [
      { s: 1, k: 'statement', text: 'In der i-Kfz-App', sub: 'vom Kraftfahrt-Bundesamt', art: { a: 'licence', mode: 'phone' }, src: BMVD },
      { s: 2, k: 'figure', value: '0 €', unit: 'kostet der Digitale Führerschein', art: { a: 'smile' }, src: BMVD },
      { s: 3, k: 'statement', text: 'Gilt nur\nin Deutschland.', art: { a: 'car' } },
      { s: 4, k: 'statement', text: 'Immer dabei:\nAusweis oder Pass.', art: { a: 'id', mode: 'pass' } },
      { s: 5, k: 'card', kind: 'achtung', text: 'Die App ersetzt\nden Umtausch nicht.', art: { a: 'licence', mode: 'invalid' }, src: BMVD },
      { s: 6, k: 'source', id: 'digital', url: 'bmv.de/SharedDocs/DE/Artikel/K/digitaler-fuehrerschein.html', name: 'Bundesverkehrsministerium, Digitaler Führerschein' },
    ],
  },
  {
    n: 6, title: 'Schluss', beats: [
      { s: 0, k: 'close' },
    ],
  },
];
