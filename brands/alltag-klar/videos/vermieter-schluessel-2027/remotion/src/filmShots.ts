// Shot list: Vermieter und Schlüssel. [first line, clip or picture, framing, start second]. img/v14..v20 come from the user (picture page 14 to 20).
export type Shot = [number, string, string?, number?];
export const CROP: Record<string, [number, number]> = { ordner: [0.45, 0.5], haus_neu: [0.06, 0.1], nk_a_briefkasten: [0.42, 0.76], klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_d_handwerker: [0.3, 0.3], nk_n_schluessel: [0.88, 0.95], nk_x_lena_treppe: [0.38, 0.35], nk_y_wohnung_leer: [0.55, 0.5], vermieter_ruhig: [0.45, 0.4] };
export const WIDTH: Record<string, number> = { haus_neu: 1240, klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_n_schluessel: 820 };
export const SKIP: Record<string, number> = {};
export const STAND_IN: Record<string, string> = {};
export const SIDE: Record<string, [string[], number, number]> = {};
export const HOLD: Record<number, number> = { 0: 6, 7: 60 };
export const LEAD: Record<number, number> = {};
export const END: [number, number, number] = [7, 0, 0];
export const SFX: [number, number, string, number][] = [[6, 0.75, 'klingel.wav', 0.2]];
export const MISSING: Record<string, string> = { 'img/v14': '14: Koridorda', 'img/v15': '15: Lena kapıda', 'img/v16': '16: Anahtar yakından', 'img/v17': '17: Komşu kızgın', 'img/v18': '18: Anahtar değişimi', 'img/v19': '19: Kapıda bekliyor', 'img/v20': '20: Anahtarı geri veriyor' };
export const ORIGIN: Record<string, string> = { 'img/v22': '50% 40%', 'img/flur': '20% 40%', 'img/t12': '66% 42%', 'img/r3': '68% 32%', 'img/wn': '40% 30%', 'img/wl': '60% 30%', 'img/v14': '34% 30%', 'img/v15': '66% 30%', 'img/v16': '50% 45%', 'img/v18': '52% 50%', 'img/v20': '52% 50%', 'img/v17': '34% 30%', 'img/v19': '34% 30%', 'img/lt': '60% 35%' };
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'img/v15', 'in'], [1, 'img/v14', 'in'], [3, 'img/v16', 'in'], [5, 'kaffee', 'title']],
  1: [[0, 'haus_neu'], [2, 'img/v15', 'in'], [4, 'img/v14', 'out'], [6, 'img/v15', 'c'], [7, 'img/v16', 'c'], [8.7, 'img/v22', 'in'], [10, 'img/v15', 'out']],
  2: [[0, 'px_lampe_02', 'w'], [1, 'img/wn', 'in'], [3, 'img/wl', 'in'], [4, 'px_blumen_04', 'w'], [5, 'frage'], [7, 'img/wn', 'c'], [9, 'tippt']],
  3: [[0, 'img/t12', 'in'], [1, 'klick'], [2, 'img/v16', 'out'], [3, 's2_kuechentisch', 'w'], [4, 'img/v14', 'c'], [5, 'img/r3', 'c'], [6, 'ordner'], [7, 'px_telefonalt_03', 'w'], [8, 'px_kaffee_00', 'w'], [9, 'nk_d_handwerker'], [10, 'nk_y_wohnung_leer'], [11, 'img/v14', 'out'], [12, 'arme', 'n', 0.2], [14, 'px_dokument_09', 'w'], [14.6, 'img/wl', 'c']],
  4: [[0, 'px_rohr_00', 'w', 2.8], [1, 'px_blumen_04', 'w', 2], [2, 'px_rohr_00', 'w', 1], [3, 'klick', 'c'], [4, 'nk_x_lena_treppe', 'w'], [5, 'img/lt', 'c'], [6, 'img/v18', 'in']],
  5: [[0, 'nk_k_brief'], [2, 'ordner', 'c', 1], [3, 'nk_k_brief', 'c', 0.5], [4, 'px_sanduhr_00', 'w'], [5, 'nk_a_briefkasten'], [6, 'nk_a_briefkasten', 'c', 0.3], [6.5, 'nk_d_handwerker', 'c'], [8, 's2_kuechentisch', 'w'], [10, 'img/r3', 'in'], [11, 'px_stift_03', 'w']],
  6: [[0, 'haus_neu', 'n', 1], [2, 'img/flur', 'out'], [3, 'img/v19', 'in'], [4, 'img/v19', 'c'], [6, 'img/v20', 'in'], [8, 'frage', 'n', 1], [9, 'nk_v_beratung_neu'], [10, 'px_blumen_05', 'w'], [11, 'img/wl', 'out']],
  7: [[0, 'zeigt'], [1, 'frage'], [3, 'arme', 'n', 0.3]],
};
export const KEY: Record<string, string> = { '3-2': 'kein Recht', '3-6': 'echten Grund', '3-7': 'vorher Bescheid', '3-14': 'muss ich ihn reinlassen', '4-4': 'jemand hat, dem du vertraust', '6-9': 'Mieterverein' };
export const SOURCES: Record<string, string> = { '3-2': 'Deutscher Mieterbund', '3-3': 'Deutscher Mieterbund', '3-6': 'Bundesgerichtshof, VIII ZR 289/13', '3-7': 'Bundesgerichtshof, VIII ZR 289/13', '3-9': 'BGB § 555a', '3-10': 'Bundesgerichtshof, VIII ZR 420/21', '3-14': 'Bundesgerichtshof, VIII ZR 420/21', '4-3': 'Deutscher Mieterbund', '4-4': 'Deutscher Mieterbund', '4-5': 'Deutscher Mieterbund' };
