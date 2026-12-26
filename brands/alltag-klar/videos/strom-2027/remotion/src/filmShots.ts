// Shot list of the electricity film. [first line, clip or picture, framing, start second]; see the licence film for the framings.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/wasserkocher', 'in'], [2, 'sync/s0_02_N', 'w'], [3, 'sync/s0_03_B', 'w'], [4, 'img/vertrag', 'in'], [5, 's5_nachbar_brief', 'w'], [6, 'kaffee', 'title']],
  1: [[0, 'img/zaehler', 'in'], [1, 'img/n6', 'in'], [2, 'sync/s1_02_N', 'w'], [4, 'sync/s1_04_L', 'w'], [5, 'sync/s1_05_N', 'w'], [7, 'sync/s1_07_L', 'w'], [8, 'sync/s1_08_N', 'w'], [9, 'haus_neu'], [10, 'sync/s1_10_L', 'w'], [11, 'sync/s1_11_N', 'w'], [12, 'sync/s1_12_L', 'w']],
  2: [[0, 's2_kuechentisch', 'w'], [1, 'ordner'], [3, 'arme', 'n', 0.4], [4, 's2_kuechentisch', 'w', 0.4], [5, 'img/vertrag', 'c'], [6, 'frage']],
  3: [[0, 'tippt'], [1, 'sync/s3_01_B', 'w'], [3, 'sync/s3_03_LB', 'w'], [4, 'sync/s3_04_B', 'w'], [6, 'sync/s3_06_LB', 'w'], [7, 'sync/s3_07_B', 'w'], [9, 'img/vertrag', 'in'], [10, 'sync/s3_10_LB', 'w'], [11, 'sync/s3_11_B', 'w'], [12, 'sync/s3_12_LB', 'w'], [13, 'sync/s3_13_B', 'w'], [15, 'sync/s3_15_LB', 'w'], [16, 'sync/s3_16_B', 'w'], [17.4, 'img/vertrag', 'out'], [18, 'sync/s3_18_LB', 'w']],
  4: [[0, 'sync/s4_00_LB', 'w'], [1, 'sync/s4_01_B', 'w'], [2, 'img/wasserkocher', 'out'], [3, 'sync/s4_03_B', 'w'], [5, 'sync/s4_05_LB', 'w'], [6, 'sync/s4_06_B', 'w'], [7, 'sync/s4_07_LB', 'w'], [8, 'img/zaehler', 'c'], [9, 'sync/s4_09_B', 'w'], [10, 'haus_neu'], [11, 'img/n1', 'in']],
  5: [[0, 'sync/s5_00_NT', 'w'], [1, 'sync/s5_01_LT', 'w'], [3, 'sync/s5_03_NB', 'w'], [4, 'sync/s5_04_LT', 'w'], [5, 'sync/s5_05_NT', 'w'], [6, 'sync/s5_06_LT', 'w'], [8, 'sync/s5_08_NT', 'w']],
  6: [[0, 'img/vertrag', 'in'], [1, 'frage'], [2, 'img/wasserkocher', 'in'], [3, 'img/zaehler', 'in'], [4, 'img/zaehler', 'c'], [5, 'arme', 'n', 0.2], [7, 'ordner'], [8, 'tippt'], [10, 'zeigt'], [11, 'frage'], [12, 'zeigt'], [13, 'kaffee']],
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
