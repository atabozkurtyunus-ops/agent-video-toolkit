// Shot list of the electricity film. [first line, clip or picture, framing, start second]; see the licence film for the framings.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/wasserkocher', 'in'], [2, 'img/n6', 'in'], [3, 'img/b8', 'in'], [4, 'img/vertrag', 'in'], [5, 's5_nachbar_brief', 'w'], [6, 'kaffee', 'title']],
  1: [[0, 'img/zaehler', 'in'], [1, 'img/n6', 'in'], [4, 'img/l7', 'in'], [5, 'img/n6', 'c'], [7, 'img/l7', 'out'], [8, 'img/n6', 'out'], [9, 'haus_neu'], [10, 'img/l7', 'c'], [11, 'img/n6', 'in'], [12, 'img/l7', 'in']],
  2: [[0, 's2_kuechentisch', 'w'], [1, 'img/vertrag', 'out'], [2, 'ordner'], [3, 'arme', 'n', 0.4], [4, 'tippt'], [5, 'img/vertrag', 'c'], [6, 'frage']],
  3: [[0, 'klick'], [1, 'img/b8', 'in'], [3, 'img/lb', 'in'], [4, 'img/b8', 'out'], [6, 'img/lb', 'out'], [7, 'img/b8', 'in'], [9, 'img/vertrag', 'in'], [10, 'img/lb', 'in'], [11, 'img/b8', 'c'], [12, 'img/lb', 'c'], [13, 'img/b8', 'in'], [15, 'img/lb', 'in'], [16, 'img/b8', 'out'], [17.4, 'img/vertrag', 'out'], [18, 'img/lb', 'in']],
  4: [[0, 'img/lb', 'out'], [1, 'img/b8', 'in'], [2, 'img/wasserkocher', 'out'], [3, 'img/b8', 'c'], [5, 'img/lb', 'in'], [6, 'img/b8', 'in'], [7, 'img/lb', 'c'], [8, 'img/zaehler', 'c'], [9, 'img/b8', 'out'], [10, 'haus_neu'], [11, 'img/n1', 'in']],
  5: [[0, 'img/n1', 'in'], [1, 'nk_x_lena_treppe', 'w', 1.3], [3, 's5_nachbar_brief', 'w'], [4, 'nk_x_lena_treppe', 'w', 2.6], [5, 'img/n1', 'c'], [6, 'nk_x_lena_treppe', 'w', 0.2], [8, 'img/n1', 'in']],
  6: [[0, 'zeigt'], [1, 'frage'], [2, 'teilt'], [3, 'ordner'], [4, 'kaffee'], [5, 'arme', 'n', 0.2], [7, 'klick'], [8, 'teilt'], [9, 'tippt'], [10, 'zeigt'], [11, 'frage', 'n', 1], [12, 'kaffee'], [13, 'teilt', 'n', 0.1]],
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
