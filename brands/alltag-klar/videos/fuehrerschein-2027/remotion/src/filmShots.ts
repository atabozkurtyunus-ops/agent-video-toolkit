// Shot list of the licence film. [first line, clip or picture, framing, start second]
// 'img/x' = full-frame picture (made by the user with Gemini) with a slow camera move; framing 'in', 'out' or 'c' (closer).
// 'w' = full-frame clip from lena/wide. 'sync/s1_02_N' = lip-synced, begins with scene 1, line 2, finds its own place.
// Portrait clips: 'n' normal, 'c' close, 'title'. 1.45 = 45 % into line 1. Clips never play slower than normal.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/auto', 'in'], [1, 'sync/s0_01_LP'], [2, 'img/kontrolle', 'in'], [3, 'sync/s0_03_S', 'w'], [4, 'sync/s0_04_LA', 'w'], [5, 'img/karte', 'in'], [6, 'kaffee', 'title']],
  1: [[0, 'nk_x_lena_treppe', 'w'], [1, 'img/n1', 'in'], [2, 'sync/s1_02_N', 'w'], [4, 'sync/s1_04_LT', 'w'], [5, 'sync/s1_05_N', 'w'], [7, 'sync/s1_07_LT', 'w'], [9, 'sync/s1_09_N', 'w'], [11, 'img/karte', 'out'], [13, 'img/karte', 'c'], [14, 'frage']],
  2: [[0, 'klick'], [1, 'tippt'], [1.55, 'nk_b_rechner', 'n', 0.8], [2, 'nein', 'n', 2.4], [3, 'ordner'], [3.6, 'arme', 'n', 0.4], [4, 'img/auto', 'out'], [5, 'img/n1', 'out'], [7, 'ueber', 'n', 1], [7.45, 'teilt'], [8, 'zeigt'], [9, 'klick', 'n', 1], [10, 'frage', 'n', 1.5]],
  3: [[0, 'nk_q_ruhig'], [1, 'nk_q_ruhig', 'c', 1], [2, 'sync/s3_02_LP'], [3, 'img/auto', 'c'], [4, 'nk_q_ruhig', 'c', 0.5], [6, 'img/kontrolle', 'in'], [7, 'sync/s3_07_LP'], [8, 'nk_q_ruhig', 'n', 0], [11, 'kaffee'], [12, 'teilt'], [13, 'klick', 'n', 1.5], [14, 'arme', 'n', 1.2]],
  4: [[0, 'img/am_schalter', 'in'], [0.4, 'sync/s4_00_S', 'w'], [1, 'sync/s4_01_LA', 'w'], [2, 'sync/s4_02_S', 'w'], [3, 'sync/s4_03_LA', 'w'], [4, 'sync/s4_04_S', 'w'], [5, 'img/foto', 'in'], [6, 'sync/s4_06_S', 'w'], [8, 'sync/s4_08_LA', 'w'], [9, 'sync/s4_09_S', 'w'], [10, 'img/l4', 'in'], [11, 'sync/s4_11_LA', 'w'], [12, 'sync/s4_12_S', 'w'], [13, 'sync/s4_13_LA', 'w'], [14, 'sync/s4_14_S', 'w'], [15, 'nein', 'n', 3], [16, 'img/n5', 'in']],
  5: [[0, 'sync/s5_00_NH', 'w'], [1, 'sync/s5_01_LT', 'w'], [2, 'sync/s5_02_NH', 'w'], [4, 'nk_x_lena_treppe', 'w', 1.3], [5, 'sync/s5_02_NH', 'w'], [6, 'sync/s5_06_LT', 'w'], [7, 'sync/s5_07_NH', 'w']],
  6: [[0, 'zeigt'], [1, 'frage'], [2, 'tippt'], [3, 'ordner'], [4, 'arme', 'n', 0.2], [6, 'teilt'], [7, 'nk_a_briefkasten'], [8, 'nk_b_rechner'], [9, 'zeigt'], [10, 'frage', 'n', 1], [11, 'kaffee'], [12, 'teilt', 'n', 0.1]],
};
export const CROP: Record<string, [number, number]> = { nk_a_briefkasten: [0.42, 0.76], nk_b_rechner: [0.8, 0.72], ordner: [0.45, 0.5] };
export const WIDTH: Record<string, number> = { nk_b_rechner: 880 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SOURCES: Record<string, string> = {
  '1-5': 'Bundesverkehrsministerium', '1-9': 'Fahrerlaubnis-Verordnung', '2-1': 'Fahrerlaubnis-Verordnung, Anlage 8e', '2-3': 'Fahrerlaubnis-Verordnung, Anlage 8e', '2-4': 'Fahrerlaubnis-Verordnung, Anlage 8e', '2-7': 'Fahrerlaubnis-Verordnung, Anlage 8e', '2-8': 'Fahrerlaubnis-Verordnung, Anlage 8e',
  '3-1': 'Bundesverkehrsministerium', '3-3': 'Bundesverkehrsministerium', '3-4': 'Bundesverkehrsministerium', '4-4': 'Bundesverkehrsministerium', '4-6': 'Bundesverkehrsministerium', '4-10': 'Bundesverkehrsministerium', '4-12': 'Fahrerlaubnis-Verordnung § 24a', '4-14': 'Bundesverkehrsministerium', '5-2': 'Bundesverkehrsministerium', '5-8': 'Bundesverkehrsministerium',
};
