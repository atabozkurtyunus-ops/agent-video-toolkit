// Shot list: Polizei am Telefon. [first line, clip or picture, framing, start second]. img/t10..t13 come from the user (picture page 10 to 13).
export type Shot = [number, string, string?, number?];
export const CROP: Record<string, [number, number]> = { ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_d_handwerker: [0.3, 0.3], nk_n_schluessel: [0.88, 0.95], nk_x_lena_treppe: [0.38, 0.35], nk_y_wohnung_leer: [0.55, 0.5], vermieter_ruhig: [0.45, 0.4] };
export const WIDTH: Record<string, number> = { haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_n_schluessel: 820 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SIDE: Record<string, [string[], number, number]> = {};
export const HOLD: Record<number, number> = { 0: 6, 8: 60 };
export const LEAD: Record<number, number> = { 3: 34, 7: 34 };
export const END: [number, number, number] = [8, 3, 3];
export const SFX: [number, number, string, number][] = [[1, 0.6, 'ring.wav', 0.16], [1, 8, 'besetzt.wav', 0.12], [3, -1, 'ring.wav', 0.22], [7, -1, 'ring.wav', 0.22]];
export const MISSING: Record<string, string> = { 'img/t10': '10: Lena ciddi', 'img/t11': '11: Komşu rahatlıyor', 'img/t12': "12: Lena'nın telefonu çalıyor", 'img/t13': '13: Not kağıdı' };
export const ORIGIN: Record<string, string> = { 'img/lp': '50% 35%', 'img/r3': '68% 32%', 'img/schock': '45% 30%', 'img/wn': '40% 30%', 'img/wl': '60% 30%', 'img/n1': '49% 40%', 'img/nb': '35% 34%', 'img/lt': '60% 35%', 'img/t10': '68% 32%', 'img/t11': '34% 32%', 'img/t12': '66% 42%', 'img/t13': '50% 50%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/schock', 'in'], [2, 'img/t10', 'in'], [3, 'img/schock', 'c'], [5, 'frage'], [6, 'kaffee', 'title']],
  1: [[0, 'px_kaffee_02', 'w'], [1, 'img/t12', 'c'], [3, 'img/lp', 'in'], [5, 'img/t12', 'c'], [6, 'img/lp', 'out'], [8, 'tippt'], [9, 'frage', 'n', 1]],
  2: [[0, 'img/n1', 'in'], [2, 'nk_x_lena_treppe', 'w'], [3, 'img/n1', 'c'], [5, 'px_kaffee_00', 'w', 1]],
  3: [[0, 'px_telefon_10', 'w'], [1, 'img/schock', 'out'], [5, 'px_lampe_02', 'w'], [7, 'px_muenzen_09', 'w'], [8, 'img/schock', 'in'], [10, 'img/t10', 'c'], [13, 'arme', 'n', 0.4], [15, 'img/t13', 'in'], [17, 'img/t13', 'c'], [18, 'px_telefonalt_03', 'w'], [19, 'px_lampe_02', 'w', 1]],
  4: [[0, 'px_telefon_10', 'w', 0.5], [2, 'img/t10', 'out'], [3, 'ordner'], [4, 'px_blumen_04', 'w'], [5, 'px_telefonalt_03', 'w', 1], [7, 'img/t11', 'in'], [10, 'img/t11', 'c'], [14, 'img/t10', 'in'], [16, 'px_telefon_10', 'w', 1.5]],
  5: [[0, 'px_kaffee_00', 'w'], [2, 'arme', 'n', 0.2], [3, 'px_sanduhr_00', 'w'], [4, 's2_kuechentisch', 'w'], [5, 'img/r3', 'c'], [6, 'px_lampe_02', 'w', 1], [7, 'klick'], [8, 'nk_k_brief'], [9, 'px_kaffee_00', 'w', 2], [11, 'px_kaffee_02', 'w', 1], [12, 'img/wl', 'out'], [13, 'nk_a_briefkasten']],
  6: [[0, 'nk_a_briefkasten', 'c', 0.3], [1, 'img/lt', 'in'], [2, 'frage'], [3, 'img/nb', 'in'], [4, 's2_kuechentisch', 'w'], [4.5, 'tippt', 'n', 1], [5, 'img/nb', 'c'], [6, 'nk_x_lena_treppe', 'z', 0.5], [7, 'px_dokument_09', 'w'], [8, 'nk_k_brief', 'n', 0.5], [9, 'img/lt', 'c']],
  7: [[0, 'px_lampe_02', 'w'], [1, 'img/t11', 'in'], [3, 'px_blumen_04', 'w', 2], [5, 'px_telefonalt_03', 'w'], [6, 'img/wl', 'in'], [7, 'px_kaffee_02', 'w', 1]],
  8: [[0, 'px_telefonalt_03', 'w', 1], [1, 'px_telefon_10', 'w', 2], [2, 'px_muenzen_09', 'w'], [3, 'zeigt'], [4, 'teilt'], [6, 'frage']],
};
export const KEY: Record<string, string> = { '3-15': 'Leg auf!', '4-6': 'gefälscht', '4-16': '110', '5-4': 'sofort auflegen', '5-8': 'Kennwort', '6-4': 'nicht zahlen', '6-7': 'kostenlose Musterbriefe', '6-9': 'Ich höre Sie', '8-0': 'Auflegen', '8-1': 'Selbst anrufen', '8-2': 'Kein Geld' };
export const SOURCES: Record<string, string> = { '4-6': 'Bundesnetzagentur', '4-16': 'Polizei-Beratung', '5-4': 'Polizei-Beratung', '5-5': 'Polizei-Beratung', '5-7': 'Polizei-Beratung', '5-8': 'Polizei-Beratung', '6-4': 'Verbraucherzentrale', '6-7': 'Verbraucherzentrale', '6-9': 'Verbraucherzentrale', '8-0': 'Polizei-Beratung', '8-1': 'Polizei-Beratung', '8-2': 'Polizei-Beratung' };
