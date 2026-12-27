// Shot list of the electricity film. [first line, clip or picture, framing, start second]; see the licence film for the framings.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/wasserkocher', 'in'], [2, 'img/zaehler', 'c'], [3, 's2_kuechentisch', 'w'], [4, 'img/vertrag', 'in'], [5, 's5_nachbar_brief', 'w'], [6, 'kaffee', 'title']],
  1: [[0, 'img/zaehler', 'in'], [1, 'img/n6', 'in'], [2, 'sync/s1_02_N', 'w'], [4, 'sync/s1_04_L', 'w'], [5, 'img/wasserkocher', 'out'], [6, 'sync/s1_05_N', 'w'], [7, 'sync/s1_07_L', 'w'], [8, 'img/l7', 'in'], [9, 'haus_neu'], [10, 'sync/s1_10_L', 'w'], [11, 'sync/s1_11_N', 'w'], [12, 'img/zaehler', 'c']],
  2: [[0, 's2_kuechentisch', 'w'], [1, 'ordner'], [3, 'arme', 'n', 0.4], [4, 's2_kuechentisch', 'w', 0.4], [5, 'img/vertrag', 'c'], [6, 'frage']],
  3: [[0, 'teilt'], [1, 'tippt'], [2, 's2_kuechentisch', 'w'], [3, 'tippt', 'c', 1.2], [4, 'frage'], [5, 's2_kuechentisch', 'w', 0.4], [6, 'img/wasserkocher', 'in'], [7, 'img/vertrag', 'in'], [8, 'img/vertrag', 'c'], [9, 'ordner'], [10, 'kaffee'], [11, 's2_kuechentisch', 'w'], [11.9, 'nk_a_briefkasten'], [13, 'teilt', 'c', 0.5], [13.5, 'img/vertrag', 'out'], [14, 'frage', 'n', 1], [15, 'img/haushalt', 'in'], [16, 'ordner', 'n', 1], [16.5, 'nk_b_rechner', 'n', 0.3], [17, 'arme', 'n', 1]],
  4: [[0, 'img/wasserkocher', 'in'], [1, 'img/haushalt', 'out'], [3, 'klick'], [4, 'ordner', 'c'], [5, 'frage'], [6, 'tippt', 'n', 1], [7, 'img/zaehler', 'in'], [8, 'nk_b_rechner'], [9, 'img/n1', 'in']],
  5: [[0, 'img/lt', 'in'], [1, 'img/vertrag', 'in'], [3, 'sync/s5_03_NB', 'w'], [4, 'img/vertrag', 'c'], [5, 'sync/s5_05_NT', 'w'], [6, 'img/wasserkocher', 'in'], [7, 'img/vertrag', 'out'], [8, 'img/lt', 'in']],
  6: [[0, 'img/vertrag', 'in'], [1, 'img/haushalt', 'in'], [2, 'img/wasserkocher', 'in'], [3, 'img/zaehler', 'in'], [4, 'img/zaehler', 'c'], [5, 'arme', 'n', 0.2], [7, 'ordner'], [8, 'tippt'], [10, 'zeigt'], [11, 'frage'], [12, 'tippt'], [13, 'kaffee']],
};
export const CROP: Record<string, [number, number]> = { ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_b_rechner: [0.6, 0.6] };
export const WIDTH: Record<string, number> = { haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_b_rechner: 760 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
// One key figure or word at a time, larger and yellow inside the caption.
export const KEY: Record<string, string> = { '0-2': '44 Euro', '0-3': 'Preisgarantie', '1-5': '2 Cent', '1-6': '44 Euro', '1-8': '28 Euro', '3-13': 'sinkt', '3-16': 'alte und die neue Steuer', '4-7': 'Zählerstand', '6-0': 'Preisgarantie', '6-4': '2027' };
// Large words in the free half of the picture instead of a caption: [text lines, left, top].
export const SIDE: Record<string, [string[], number, number]> = { '2-5': [['Preisgarantie'], 1010, 780], '3-2': [['1', 'Steuern', 'ausgenommen'], 110, 330], '3-5': [['2', 'Voller', 'Festpreis'], 110, 330] };
export const SOURCES: Record<string, string> = {
  '1-3': 'Bundesgesetzblatt 2026 I Nr. 393', '1-5': 'Verbraucherzentrale', '1-6': 'Verbraucherzentrale', '1-8': 'Verbraucherzentrale', '3-3': 'Energiewirtschaftsgesetz § 118', '3-6': 'Verbraucherzentrale', '3-13': 'Energiewirtschaftsgesetz § 118', '3-16': 'Energiewirtschaftsgesetz § 118', '4-3': 'Verbraucherzentrale', '4-6': 'Energiewirtschaftsgesetz § 41', '4-7': 'Verbraucherzentrale', '6-4': 'Stromsteuergesetz § 16',
};
