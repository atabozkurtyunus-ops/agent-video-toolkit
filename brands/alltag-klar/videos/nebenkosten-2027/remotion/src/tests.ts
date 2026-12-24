import { Chapter } from './episode';
// Two test openings (24.12.2026): 8 tells a story, 9 judges cases.
export const TESTS: Chapter[] = [
  { n: 8, title: 'Geschichte', beats: [
    { s: 0, k: 'hook', words: 'Ein Brief\nim Januar', key: 'Brief' },
    { s: 1, k: 'hook', words: 'Nebenkosten\nfür 2025' },
    { s: 2, k: 'hook', words: 'Nachzahlen?', bg: 'danger' },
    { s: 3, k: 'hook', words: 'Der Schreck', key: 'Schreck', bg: 'danger' },
    { s: 4, k: 'hook', words: 'Moment.\nDas Datum!' , bg: 'normal' },
    { s: 5, k: 'hook', words: 'Zu spät!', key: 'spät', bg: 'solution' },
    { s: 6, k: 'hook', words: 'Meistens nichts\nnachzahlen', key: 'nichts', bg: 'solution' },
    { s: 7, k: 'hook', words: 'Das ist erst\nder Anfang.', key: 'Anfang' },
  ] },
  { n: 9, title: 'Darf er das?', beats: [
    { s: 0, k: 'hook', words: 'Das darf er\nnicht verlangen!', key: 'nicht', bg: 'danger' },
    { s: 1, k: 'statement', text: 'Fall 1:\nAbrechnung zu spät', key: 'Abrechnung', bg: 'normal' },
    { s: 2, k: 'hook', words: 'Darf er das?', bg: 'normal' },
    { s: 3, k: 'figure', value: 'Nein.', unit: 'Meistens nicht mehr.', bg: 'danger' },
    { s: 4, k: 'statement', text: 'Fall 2:\nHeizung kaputt', key: 'Heizung', bg: 'normal' },
    { s: 5, k: 'statement', text: 'Er will Geld für\ndie Reparatur.', key: 'Reparatur', bg: 'normal' },
    { s: 6, k: 'hook', words: 'Darf er das?', bg: 'normal' },
    { s: 7, k: 'figure', value: 'Nein.', unit: 'Reparaturen zahlt der Vermieter.', bg: 'danger' },
  ] },
];
