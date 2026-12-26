// Shot list of the electricity film. [first line, clip or picture, framing, start second]; see the licence film for the framings.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/wasserkocher', 'in'], [2, 'img/zaehler', 'c'], [3, 'sync/s0_03_B', 'w'], [4, 'img/vertrag', 'in'], [5, 's5_nachbar_brief', 'w'], [6, 'kaffee', 'title']],
  1: [[0, 'img/zaehler', 'in'], [1, 'img/n6', 'in'], [2, 'sync/s1_02_N', 'w'], [4, 'sync/s1_04_L', 'w'], [5, 'img/wasserkocher', 'out'], [6, 'sync/s1_05_N', 'w'], [7, 'sync/s1_07_L', 'w'], [8, 'img/l7', 'in'], [9, 'haus_neu'], [10, 'sync/s1_10_L', 'w'], [11, 'sync/s1_11_N', 'w'], [12, 'h1_05_N', 'z']],
  2: [[0, 's2_kuechentisch', 'w'], [1, 'ordner'], [3, 'arme', 'n', 0.4], [4, 's2_kuechentisch', 'w', 0.4], [5, 'img/vertrag', 'c'], [6, 'frage']],
  3: [[0, 'tippt'], [1, 'sync/s3_01_B', 'w'], [3, 'h3_16_B', 'z'], [4, 'sync/s3_04_B', 'w'], [5, 'h3_12_LB', 'w'], [6, 'h3_16_B', 'z', 1.5], [7, 'sync/s3_07_B', 'w'], [8, 'h3_12_LB', 'z', 1.6], [9, 'img/vertrag', 'in'], [10, 'img/vertrag', 'c'], [11, 'sync/s3_11_B', 'w'], [12, 'h3_16_B', 'z', 1.7], [13, 'sync/s3_13_B', 'w'], [14, 'h3_12_LB', 'w', 0.8], [15, 'h3_16_B', 'z', 0.8], [16, 'sync/s3_16_B', 'w'], [17.4, 'img/vertrag', 'out'], [18, 'h3_16_B', 'z', 1.9]],
  4: [[0, 'img/wasserkocher', 'in'], [1, 'sync/s4_01_B', 'w'], [2, 'img/zaehler', 'in'], [3, 'sync/s4_03_B', 'w'], [4, 'h3_12_LB', 'w', 2], [5, 'h3_16_B', 'z', 1.9], [6, 'sync/s4_06_B', 'w'], [7, 'h3_16_B', 'z', 0.4], [8, 'img/zaehler', 'c'], [9, 'sync/s4_09_B', 'w'], [10, 'haus_neu'], [11, 'img/n1', 'in']],
  5: [[0, 'img/lt', 'in'], [1, 'h5_00_NT', 'z'], [3, 'sync/s5_03_NB', 'w'], [4, 's5_nachbar_brief', 'w'], [5, 'sync/s5_05_NT', 'w'], [6, 'h5_05_NT', 'z'], [7, 'img/vertrag', 'out'], [8, 'img/lt', 'in']],
  6: [[0, 'img/vertrag', 'in'], [1, 'frage'], [2, 'img/wasserkocher', 'in'], [3, 'img/zaehler', 'in'], [4, 'img/zaehler', 'c'], [5, 'arme', 'n', 0.2], [7, 'ordner'], [8, 'tippt'], [10, 'zeigt'], [11, 'frage'], [12, 'tippt'], [13, 'kaffee']],
};
export const CROP: Record<string, [number, number]> = { ordner: [0.45, 0.5], haus_neu: [0.06, 0.1] };
export const WIDTH: Record<string, number> = { haus_neu: 1240 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
// One key figure or word at a time, larger and yellow inside the caption.
export const KEY: Record<string, string> = { '0-2': '44 Euro', '0-3': 'Preisgarantie', '1-5': '2 Cent', '1-6': '44 Euro', '1-8': '28 Euro', '3-14': 'sinkt', '3-17': 'beide Steuersätze', '4-8': 'Zählerstand', '6-0': 'Preisgarantie', '6-4': '2027' };
// Large words in the free half of the picture instead of a caption: [text lines, left, top].
export const SIDE: Record<string, [string[], number, number]> = { '2-5': [['Preisgarantie'], 1010, 780], '3-4': [['1', 'Steuern', 'ausgenommen'], 1130, 330], '3-7': [['2', 'Voller', 'Festpreis'], 1130, 330] };
export const SOURCES: Record<string, string> = {
  '1-3': 'Bundesgesetzblatt 2026 I Nr. 393', '1-5': 'Verbraucherzentrale', '1-6': 'Verbraucherzentrale', '1-8': 'Verbraucherzentrale', '3-5': 'Energiewirtschaftsgesetz § 118', '3-8': 'Verbraucherzentrale', '3-14': 'Energiewirtschaftsgesetz § 118', '3-17': 'Energiewirtschaftsgesetz § 118', '4-3': 'Verbraucherzentrale', '4-6': 'Energiewirtschaftsgesetz § 41', '4-8': 'Verbraucherzentrale', '6-4': 'Stromsteuergesetz § 16',
};
