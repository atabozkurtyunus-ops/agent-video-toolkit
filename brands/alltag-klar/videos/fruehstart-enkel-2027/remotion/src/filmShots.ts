// Shot list: Frühstart-Rente für Enkel. [first line, clip or picture, framing, start second]. img/f23..f29 come from the user (picture prompts 23 to 29).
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
export const MISSING: Record<string, string> = { 'img/f23': '23: Komşu sevinçli, elinde kâğıt', 'img/f24': '24: Komşu düşünceli', 'img/f25': '25: İki torunun fotoğrafı', 'img/f26': '26: Kalem imzaya hazır', 'img/f29': '29: Mia ve boş kumbara' };
export const ORIGIN: Record<string, string> = { 'img/wn': '40% 30%', 'img/wl': '60% 30%', 'img/t10': '68% 32%', 'img/t12': '66% 42%', 'img/r3': '68% 32%', 'img/f23': '40% 32%', 'img/f24': '40% 32%', 'img/f25': '58% 50%', 'img/f25b': '46% 50%', 'img/zehn1': '45% 45%', 'img/f26': '52% 58%', 'img/f27': '52% 55%', 'img/f27a': '0% 60%', 'img/f27b': '100% 60%', 'img/f28': '48% 30%', 'img/f30': '60% 45%', 'img/f29': '62% 45%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/f23', 'in'], [2, 'img/wl', 'in'], [3, 'img/f23', 'c'], [5, 'img/f26', 'in'], [6, 'img/t10', 'c'], [8, 'kaffee', 'title']],
  1: [[0, 'img/f25', 'in'], [3, 'px_gesetz', 'w'], [5, 'img/f23', 'out'], [6, 'arme'], [7, 'img/zehn1', 'in'], [8, 'px_torte', 'w'], [9, 'img/f24', 'in'], [11, 'px_muenzen_09', 'w'], [12, 'px_sparen_00', 'w', 1], [13, 'px_scheine', 'w'], [14, 'nk_b_rechner'], [16, 'arme', 'n', 0.4]],
  2: [[0, 'img/f26', 'c'], [1, 'frage'], [2, 'klick'], [3, 'px_sparen_00', 'w'], [5, 'img/wn', 'in'], [6, 'img/wl', 'c'], [7, 'ordner'], [8, 'px_sanduhr_00', 'w'], [9, 'img/wn', 'c'], [10, 'img/wl', 'out']],
  3: [[0, 'img/f25', 'c'], [2, 'img/t10', 'in'], [4, 'px_gesetz', 'w', 1], [5, 'img/f29', 'in'], [6, 'img/f24', 'c'], [8, 'frage', 'n', 1], [9, 'img/zehn1', 'c'], [11, 'img/wl', 'in']],
  4: [[0, 'px_moped', 'w'], [1, 'img/t10', 'in'], [2, 'px_sanduhr_00', 'w', 1], [3, 'img/t10', 'c'], [4, 'img/f24', 'out'], [5, 'px_sparen_00', 'w'], [6, 's2_kuechentisch', 'w'], [7, 'img/f28', 'in']],
  5: [[0, 'img/f27', 'in'], [1, 'img/f27a', 'c'], [2, 'img/f27b', 'c'], [3, 'img/f25b', 'c'], [4, 'img/f30', 'in']],
  6: [[0, 'zeigt'], [1, 'frage'], [3, 'arme']],
};
export const KEY: Record<string, string> = { '1-7': 'zehn Euro im Monat', '1-11': '1.440 Euro', '1-16': 'niemand', '2-4': 'Automatisch', '2-6': 'nichts tun', '2-8': 'vor seinem 35. Geburtstag', '3-4': 'ab dem Jahrgang 2020', '4-2': 'für seine Rente', '5-3': 'ab Jahrgang 2020' };
export const SOURCES: Record<string, string> = { '1-4': 'Bundesgesetzblatt 2026 I Nr. 371', '1-7': 'Frühstartrentengesetz § 2', '1-8': 'Frühstartrentengesetz § 1', '1-15': 'Bundesregierung', '2-3': 'Frühstartrentengesetz § 21', '2-7': 'Frühstartrentengesetz § 9', '2-8': 'Frühstartrentengesetz § 9', '3-4': 'Frühstartrentengesetz § 30', '4-2': 'Frühstartrentengesetz § 2', '4-6': 'Frühstartrentengesetz § 27' };
