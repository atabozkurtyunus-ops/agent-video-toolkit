// Shot list: Arbeiten in der Rente. [first line, clip or picture, framing, start second]. img/r1..r9 come from the user (picture page 1 to 9).
export type Shot = [number, string, string?, number?];
export const CROP: Record<string, [number, number]> = { ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_d_handwerker: [0.3, 0.3], nk_n_schluessel: [0.88, 0.95], nk_x_lena_treppe: [0.38, 0.35], nk_y_wohnung_leer: [0.55, 0.5], vermieter_ruhig: [0.45, 0.4] };
export const WIDTH: Record<string, number> = { haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_n_schluessel: 820 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SIDE: Record<string, [string[], number, number]> = {};
export const HOLD: Record<number, number> = { 0: 6, 7: 60 };
export const LEAD: Record<number, number> = {};
export const END: [number, number, number] = [7, 0, 0];
export const SFX: [number, number, string, number][] = [[6, 6, 'ring.wav', 0.16]];
export const MISSING: Record<string, string> = { 'img/r1': '1: Anne', 'img/r2': '2: Anne endişeli', 'img/r3': '3: Lena annesinde', 'img/r4': '4: İki kağıt', 'img/r5': '5: Anne sevinçli', 'img/r6': '6: Anne not yazıyor', 'img/r7': '7: Anne fırında', 'img/r8': '8: Fırın dükkanı' };
export const ORIGIN: Record<string, string> = { 'img/r1': '32% 32%', 'img/r2': '32% 32%', 'img/r3': '68% 32%', 'img/r12': '66% 38%', 'img/r5': '32% 32%', 'img/r6': '32% 36%', 'img/r7': '34% 30%', 'img/r4': '50% 55%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/r2', 'in'], [1, 'img/r3', 'in'], [3, 'img/r2', 'c'], [5, 'img/r4', 'in'], [6, 'frage'], [7, 'kaffee', 'title']],
  1: [[0, 'px_kaffee_02', 'w'], [2, 'img/r8', 'in'], [3, 'img/r3', 'c'], [4, 'img/r1', 'in'], [6, 'arme', 'n', 0.4], [7, 'img/r4', 'out']],
  2: [[0, 'img/r1', 'c'], [1, 'img/r12', 'in'], [3, 'klick'], [3.6, 'ordner'], [4, 'px_muenzen_09', 'w'], [5, 'img/r3', 'out'], [7, 's2_kuechentisch', 'w'], [8, 'px_dokument_09', 'w'], [9, 'px_kaffee_00', 'w'], [10, 'img/r4', 'c']],
  3: [[0, 'px_brot_01', 'w'], [1, 'img/r8', 'out'], [2, 'px_dokument_09', 'w'], [3, 'px_muenzen_09', 'w', 1], [4, 'img/r4', 'c'], [6, 'img/r12', 'c'], [8, 'img/r2', 'out'], [9, 'frage', 'n', 1], [11, 'px_sparen_00', 'w'], [12, 'px_teig_01', 'w'], [13, 'img/r12', 'in'], [14, 'px_stift_03', 'w'], [15, 'img/r1', 'c'], [16, 'ordner', 'c']],
  4: [[0, 'tippt', 'n', 1], [1, 'px_dokument_09', 'w'], [2, 'px_muenzen_09', 'w'], [3, 'arme', 'n', 0.2], [5, 'px_sanduhr_00', 'w'], [6, 'nk_w_lena_buero'], [7, 'px_kaffee_00', 'w'], [9, 'img/r3', 'in'], [10, 's2_kuechentisch', 'w'], [11, 'frage']],
  5: [[0, 'img/r12', 'out'], [1, 'ordner', 'n', 1], [2, 'img/r8', 'in'], [3, 'klick', 'n', 1], [4, 'px_stift_03', 'w'], [5, 'px_teig_01', 'w'], [6, 'px_sparen_00', 'w', 0.5], [8, 'img/r1', 'in'], [10, 'arme', 'n', 0.4], [11, 'px_sanduhr_00', 'w', 1.5]],
  6: [[0, 'px_stift_03', 'w'], [2, 'img/r2', 'out'], [3, 'px_teig_04', 'w'], [4, 'px_muenzen_09', 'w', 1], [5, 'px_sanduhr_00', 'w', 1], [6, 'px_morgen_04', 'w'], [8, 'img/r7', 'in'], [9, 'px_teig_04', 'w', 2.5], [10, 'img/r7', 'c']],
  7: [[0, 'zeigt'], [1, 'frage'], [3, 'arme', 'n', 0.3]],
};
export const KEY: Record<string, string> = { '0-4': 'Rente kürzen', '2-3': 'beliebig viel', '2-6': 'nicht gekürzt', '3-1': '633 Euro', '3-3': '1.200 Euro', '3-7': 'Aktivrente', '3-11': '2.000 Euro', '5-6': 'steigt deine Rente' };
export const SOURCES: Record<string, string> = { '2-3': 'Bundesregierung, Rentenversicherung', '2-6': 'Bundesregierung, Rentenversicherung', '2-8': 'Sozialgesetzbuch VI § 97', '3-1': 'Sozialgesetzbuch IV § 8', '3-11': 'Einkommensteuergesetz § 3 Nr. 21', '3-14': 'Einkommensteuergesetz § 3 Nr. 21', '4-1': 'Sozialgesetzbuch V § 249 und XI § 58', '4-5': 'Einkommensteuergesetz § 3 Nr. 21', '4-11': 'Einkommensteuergesetz § 3 Nr. 21', '5-2': 'Sozialgesetzbuch VI § 5', '5-4': 'Sozialgesetzbuch VI § 5', '5-7': 'Bundesregierung', '5-11': 'Sozialgesetzbuch VI § 5' };
