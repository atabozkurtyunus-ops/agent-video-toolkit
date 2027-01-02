// Shot list: zehn Hausregeln. [first line, clip or picture, framing, start second]. img/h7..h14 come from the user, img/r0x..r10x and rneu are the sheet on the wall (regeln_bilder.cjs).
export type Shot = [number, string, string?, number?];
export const CROP: Record<string, [number, number]> = { nk_b_rechner: [0.84, 0.84], ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_d_handwerker: [0.3, 0.3], nk_n_schluessel: [0.88, 0.95], nk_x_lena_treppe: [0.38, 0.35], nk_y_wohnung_leer: [0.55, 0.5], vermieter_ruhig: [0.45, 0.4] };
export const WIDTH: Record<string, number> = { nk_b_rechner: 1900, haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_n_schluessel: 820 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SIDE: Record<string, [string[], number, number]> = {};
export const HOLD: Record<number, number> = { 0: 6, 8: 60 };
export const LEAD: Record<number, number> = {};
export const END: [number, number, number] = [8, 0, 0];
export const SFX: [number, number, string, number][] = [];
export const MISSING: Record<string, string> = { 'img/h12': '2: Komşu suçüstü', 'img/h13': '3: Kuş Heinz', 'img/h14': '4: Palmiye' };
export const ORIGIN: Record<string, string> = { 'img/wn': '40% 30%', 'img/wl': '60% 30%', 'img/f24': '40% 32%', 'img/n1': '50% 35%', 'img/nb': '45% 32%', 'img/m14': '36% 32%', 'img/m15': '36% 34%', 'img/v19': '33% 30%', 'img/m16': '38% 32%', 'img/lt': '45% 40%', 'img/h7': '62% 36%', 'img/h9': '60% 45%', 'img/h10': '62% 60%', 'img/h11': '72% 32%', 'img/h12': '36% 34%', 'img/h13': '50% 50%', 'img/h14': '50% 45%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/nb', 'in'], [1, 'img/r0x', 'in'], [2, 'img/nb', 'c'], [3, 'img/m14', 'in'], [4, 'img/h7', 'in'], [5, 'kaffee', 'title']],
  1: [[0, 'img/n1', 'in'], [1, 'img/h7', 'c'], [2, 'ordner'], [3, 'img/r0x', 'out'], [4, 'img/nb', 'out'], [5, 'arme', 'n', 0.3], [6, 'img/h7', 'out'], [7.1, 'img/r0x', 'in']],
  2: [[0, 'img/r0x', 'in'], [1, 'img/wn', 'in'], [2, 'px_karten', 'w', 0], [2.6, 'haus_neu'], [3, 'img/wl', 'in'], [3.72, 'img/r1x', 'in'], [4, 'px_dusche', 'w'], [5, 'img/f24', 'in'], [6, 'px_dusche', 'w', 0.4], [8, 'px_bohren', 'w'], [8.72, 'img/r2x', 'in']],
  3: [[0, 'px_katze', 'w'], [1, 'img/wn', 'c'], [2, 'px_fische', 'w'], [3, 'px_hund', 'w'], [4, 'px_katze', 'w', 2], [5, 'img/h13', 'in'], [5.55, 'img/r3x', 'in'], [6, 'img/m16', 'in'], [7, 'img/h13', 'c'], [8, 'img/wn', 'out'], [9, 'img/m16', 'c'], [10, 'frage'], [11, 'img/h12', 'c'], [12, 'px_rauch', 'w'], [13, 'kaffee'], [14, 'img/r3x', 'out'], [15, 'haus_neu', 'n', 0.5], [16, 'img/f24', 'c'], [17, 'px_waesche', 'w', 0.5], [17.6, 'img/r5x', 'in']],
  4: [[0, 'img/h7', 'c'], [2, 'img/nb', 'in'], [3, 'img/h10', 'in'], [4, 'img/r5x', 'out'], [5, 'img/h11', 'in'], [6, 'img/h11', 'c'], [7, 'frage', 'n', 1], [8, 'img/h11', 'out'], [9, 'img/h10', 'out'], [10, 'img/h10', 'c'], [10.7, 'img/r6x', 'in'], [11, 'img/m16', 'out']],
  5: [[0, 'arme', 'n', 0.5], [1, 'img/wl', 'out'], [2, 'px_rauch', 'w', 0.5], [3, 'px_muell', 'w'], [4, 'img/n1', 'c'], [5, 'img/r8x', 'in'], [6, 'img/r8x', 'out'], [7, 'img/h10', 'in'], [8, 'arme', 'n', 0], [9, 'img/wl', 'c'], [9.6, 'img/r9x', 'in']],
  6: [[0, 'img/h7', 'in'], [1, 'img/r9x', 'out'], [2, 'img/h12', 'in'], [3, 'img/h9', 'in'], [4, 'img/h9', 'c'], [5, 'img/h12', 'c'], [6.4, 'img/h12', 'out'], [7, 'img/h9', 'out'], [8, 'haus_neu', 'c'], [8.55, 'img/h9', 'c'], [9, 'img/n1', 'out'], [10, 'img/h12', 'c'], [11, 'img/h9', 'in'], [12, 'ordner', 'n', 0.5], [13, 'img/r10x', 'in']],
  7: [[0, 'klick'], [1, 'img/lt', 'in'], [2, 'img/v19', 'in'], [4, 'img/lt', 'c'], [5, 'img/v19', 'c'], [6, 'img/lt', 'out'], [7, 'frage', 'n', 0.5], [8, 'img/m15', 'in'], [9, 'img/h9', 'out'], [10, 'img/rneu', 'in'], [11, 'img/f24', 'in'], [12, 'img/h14', 'in'], [13, 'img/h14', 'c'], [14, 'img/rneu', 'out'], [15, 'ordner', 'c', 0], [15.6, 'img/h10', 'in'], [16, 'nk_k_brief'], [16.6, 'nk_v_beratung_neu']],
  8: [[0, 'zeigt'], [1, 'frage'], [2, 'kaffee'], [3, 'arme', 'n', 0], [4, 'frage', 'n', 1]],
};
export const KEY: Record<string, string> = { '1-2': 'vereinbart', '2-2': 'entscheidest du', '2-6': 'darfst du duschen', '3-2': 'ohne Erlaubnis', '3-13': 'normalerweise erlaubt', '4-8': 'unten abstellen', '4-9': 'Fluchtweg frei', '5-7': 'Fluchtweg', '6-11': 'Ohne Erlaubnis', '7-14': 'kein Vertrag', '7-16': 'Mieterverein' };
export const SOURCES: Record<string, string> = { '1-2': 'Berliner Mieterverein', '1-3': 'Berliner Mieterverein', '2-2': 'Berliner Mieterverein', '2-3': 'Berliner Mieterverein', '2-6': 'Berliner Mieterverein', '2-7': 'Berliner Mieterverein', '3-2': 'Berliner Mieterverein', '3-3': 'Bundesgerichtshof, VIII ZR 168/12', '3-4': 'Bundesgerichtshof, VIII ZR 168/12', '3-13': 'Berliner Mieterverein', '4-8': 'Berliner Mieterverein', '4-9': 'Berliner Mieterverein', '5-7': 'Berliner Mieterverein', '5-8': 'Berliner Mieterverein', '6-11': 'Berliner Mieterverein', '6-12': 'Amtsgericht Münster, 38 C 1858/08' };
