// Shot list: Zuzahlung und Befreiung. [first line, clip or picture, framing, start second]. img/z1..z5 come from the user.
export type Shot = [number, string, string?, number?];
export const CROP: Record<string, [number, number]> = { nk_b_rechner: [0.84, 0.84], ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_d_handwerker: [0.3, 0.3], nk_n_schluessel: [0.88, 0.95], nk_x_lena_treppe: [0.38, 0.35], nk_y_wohnung_leer: [0.55, 0.5], vermieter_ruhig: [0.45, 0.4] };
export const WIDTH: Record<string, number> = { nk_b_rechner: 1900, haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_n_schluessel: 820 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SIDE: Record<string, [string[], number, number]> = {};
export const HOLD: Record<number, number> = { 0: 6, 6: 60 };
export const LEAD: Record<number, number> = {};
export const END: [number, number, number] = [6, 0, 0];
export const SFX: [number, number, string, number][] = [];
export const MISSING: Record<string, string> = { 'img/z1': '1: Komşu şaşkın, ilaç kutuları', 'img/z2': '2: Komşu ve ayakkabı kutusu', 'img/z3': '3: Lena eczanede', 'img/z4': '4: Dört ilaç kutusu', 'img/z5': '5: Kutunun üstünde 2027' };
export const ORIGIN: Record<string, string> = { 'img/wn': '40% 30%', 'img/wl': '60% 30%', 'img/t10': '68% 32%', 'img/f24': '40% 32%', 'img/z1': '40% 32%', 'img/z2': '40% 36%', 'img/z3': '62% 32%', 'img/z4': '50% 55%', 'img/z5': '50% 50%', 'img/saft': '40% 55%', 'img/rechnen': '50% 45%', 'img/blister': '50% 50%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/z1', 'in'], [2, 'img/wl', 'in'], [3, 'img/z1', 'c'], [4, 'img/wl', 'c'], [5, 'kaffee', 'title']],
  1: [[0, 'img/z3', 'in'], [1, 'img/z4', 'in'], [3, 'px_muenzen_09', 'w'], [4, 'img/z4', 'c'], [6, 'img/f24', 'in'], [7, 'arme', 'n', 0.4], [9, 'img/blister', 'in'], [10, 'img/f24', 'c'], [11, 'img/t10', 'in']],
  2: [[0, 'img/z2', 'in'], [2, 'img/z2', 'c'], [3, 'frage'], [5, 'ordner'], [6, 'px_sparen_00', 'w'], [7, 'img/wn', 'in'], [8, 'nk_b_rechner'], [9, 'px_scheine', 'w', 1], [10, 'img/t10', 'in'], [11, 'px_blutdruck', 'w'], [13, 'img/t10', 'c']],
  3: [[0, 'img/wn', 'c'], [1, 'px_scheine', 'w'], [2, 'nk_b_rechner', 'n', 1], [3, 'img/rechnen', 'out'], [4, 'img/f24', 'out'], [5, 'arme', 'n', 1], [7, 'klick'], [8, 'px_stift_03', 'w'], [9, 'frage', 'n', 1], [10, 'img/wn', 'out'], [11, 'px_muenzen_09', 'w', 1]],
  4: [[0, 'img/saft', 'in'], [1, 'img/t10', 'out'], [2, 'img/f24', 'in'], [3, 'img/saft', 'c'], [4, 'px_zahnarzt', 'w'], [6, 'ordner', 'n', 1], [7, 'px_klinik', 'w']],
  5: [[0, 'img/z2', 'out'], [1, 'img/wl', 'in'], [3, 'img/rechnen', 'in'], [5, 'img/z5', 'in'], [6, 'px_essen', 'w'], [7, 'img/wl', 'c'], [8, 'img/rechnen', 'c'], [8.6, 'px_stift_03', 'w', 1]],
  6: [[0, 'zeigt'], [1, 'frage'], [3, 'arme']],
};
export const KEY: Record<string, string> = { '0-4': 'bis August', '1-4': '7 Euro 50', '1-5': '15 Euro', '2-6': 'nichts mehr', '2-8': 'zwei Prozent', '2-10': 'ein Prozent', '3-3': '240 Euro', '3-8': 'selbst stellen', '5-8': 'Antrag stellen' };
export const SOURCES: Record<string, string> = { '1-4': 'SGB V § 61, ab 01.01.2027', '1-5': 'SGB V § 61, ab 01.01.2027', '2-5': 'SGB V § 62', '2-8': 'SGB V § 62', '2-10': 'SGB V § 62', '2-13': 'Verbraucherzentrale', '3-7': 'Bundesgesundheitsministerium', '3-11': 'Verbraucherzentrale', '4-3': 'Verbraucherzentrale', '4-6': 'Verbraucherzentrale', '4-7': 'Bundesgesundheitsministerium' };
