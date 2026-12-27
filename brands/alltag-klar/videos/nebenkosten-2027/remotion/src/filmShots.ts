// Shot list of the film version. [first line, clip, framing]: n = normal, c = close, 'other clip' = split screen.
// Line numbers follow DREHBUCH-FILM.md (one line per sentence, per scene).
// Clips play at normal speed: a longer line gets more shots, never slow motion. 11.45 = 45 % into line 11, and one more
// than the last line = just after it. 'l' = speaker on the left, 'm' = mirrored on the right, so the two face each other.
// 'k' = mirrored on the left, 'p' = on the right as it is (lip-synced clips are mirrored beforehand).
// 'sync/s1_07_N1' = lip-synced clip that begins with scene 1, line 7. It finds its own place in the sound, so a
// cutaway can sit in the middle and the clip goes on where the voice is.
// 'w' = reverse angle, full frame with its own background: two people who face each other never have the same wall behind them.
// A conversation stays in one place: whoever answers is shown where the scene happens. Fourth value: start second.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'nk_z_nachbar_ruhig', 'n', 1], [1, 'arme', 'n', 0.9], [2, 'haus_neu'], [3, 'vermieter_ruhig', 'n', 0], [4, 'frage'], [6, 'kaffee'], [7, 'kaffee', 'title']],
  1: [[0, 'nk_a_briefkasten'], [2, 'arme', 'n', 0.4], [4, 'nk_x_lena_treppe', 'w'], [5, 'nk_z_nachbar_ruhig', 'k'], [7, 'nk_x_lena_treppe', 'z', 0.3], [9, 'nk_z_nachbar_ruhig', 'n', 0], [11, 'nk_x_lena_treppe', 'w', 1.3], [11.45, 'vermieter_ruhig', 'n', 0], [12, 'nk_x_lena_treppe', 'z', 0.8], [13, 'nk_z_nachbar_ruhig', 'k', 2.4], [14, 'haus_neu'], [15, 'nk_x_lena_treppe', 'w', 1], [17, 'nk_a_briefkasten', 'n', 0.3], [18, 'arme', 'n', 0.4], [20, 'ordner']],
  2: [[0, 's2_kuechentisch', 'w'], [1, 'nk_b_rechner'], [2, 'tippt'], [4, 'ordner', 'c'], [5, 'ueber', 'n', 1.6], [6, 'nk_y_wohnung_leer'], [7, 'frage'], [8, 'tippt', 'n', 1], [9, 'nk_q_ruhig'], [10, 'vermieter_ruhig', 'n', 0], [11, 'nk_y_wohnung_leer', 'c'], [12, 'nk_q_ruhig', 'c', 0.4]],
  3: [[0, 'img/vertrag', 'in'], [1, 'nk_q_ruhig'], [3, 'vermieter_ruhig', 'n', 0], [4.4, 'nk_d_handwerker'], [6, 'nk_e_verwaltung'], [7, 'nk_q_ruhig', 'c', 1.5], [8, 'vermieter_ruhig', 'c', 1.5], [9, 'ordner'], [9.3, 'nk_f_kabel'], [10.2, 'img/vertrag', 'c'], [11, 'nk_q_ruhig', 'n', 1], [12, 'frage'], [13, 'ordner']],
  4: [[0, 'klick'], [1, 'tippt', 'n', 1.5], [2, 'nk_c_heizung'], [3, 'img/vertrag', 'in'], [5, 'tippt'], [6, 'nk_i_oeltank'], [7, 'ordner', 'c'], [10, 'teilt'], [10.5, 'vermieter_ruhig', 'n', 0], [11, 'haus_neu'], [12, 'img/vertrag', 'c'], [13, 'klick', 'c'], [13.5, 'nk_k_brief'], [14, 'arme', 'n', 1.2], [15, 'frage']],
  5: [[0, 'tippt'], [2, 's2_kuechentisch', 'w'], [3, 'nk_k_brief'], [5, 'frage'], [6, 'arme', 'n', 0.4], [7, 'tippt', 'c', 0.5], [8, 'haus_neu'], [9, 'teilt', 'n', 1], [9.4, 'img/vertrag', 'c'], [11, 'ordner'], [12, 'kaffee'], [13, 'nk_k_brief', 'n', 0.5], [15, 'ordner', 'c', 1.5], [16, 'frage']],
  6: [[0, 'haus_neu'], [1, 'nk_a_briefkasten', 'c', 0.3], [2, 'ordner', 'n', 1.5], [3, 'nk_t_lena_freut'], [3.6, 'nk_x_lena_treppe', 'w'], [5, 'kaffee'], [6, 'tippt'], [7, 'nk_x_lena_treppe', 'z', 0.3], [8.03, 'nk_m_hausmeister'], [8.7, 'nk_x_lena_treppe', 'w', 2], [9, 'nk_d_handwerker'], [10, 'nk_x_lena_treppe', 'z', 1.5]],
  7: [[0, 'nk_a_briefkasten'], [1, 'nk_b_rechner'], [2, 'nk_k_brief'], [3, 'frage'], [5, 'tippt'], [6, 'teilt'], [8, 'arme'], [9, 'zeigt'], [10, 'frage'], [11, 'tippt'], [12, 'kaffee']],
};
// Faces stay calm and fit the matter: no shock (flur), no roaring laugh (first 2.8 s of nk_o), no raised fists (froh).
// Vertical crop: 0 keeps the top of the clip, 1 the bottom. First number normal, second close.
export const CROP: Record<string, [number, number]> = {
  klick: [0.5, 0.26], tippt: [0.5, 0.26], teilt: [0.5, 0.26], nk_k_brief: [0.4, 0.4], nk_b_rechner: [0.6, 0.6], nk_a_briefkasten: [0.42, 0.76], nk_f_kabel: [0.88, 0.95], nk_n_schluessel: [0.88, 0.95], nk_u_beraterin_neu: [0.36, 0.33], nk_w_lena_buero: [0.36, 0.33], nk_x_lena_treppe: [0.38, 0.35], nk_m_hausmeister: [0.25, 0.3], nk_d_handwerker: [0.3, 0.3],
  vermieter_ruhig: [0.45, 0.4], nk_z_nachbar_ruhig: [0.38, 0.34], nk_c_heizung: [0.45, 0.5], nk_v_beratung_neu: [0.52, 0.5], haus_neu: [0.06, 0.1], nk_y_wohnung_leer: [0.55, 0.5], nk_i_oeltank: [0.6, 0.6], ordner: [0.45, 0.5], vermieter: [0.45, 0.4], nk_e_verwaltung: [0.5, 0.5], flur: [0.42, 0.4],
};
// Narrower than usual, so the thing on the table stays in the picture.
export const WIDTH: Record<string, number> = { klick: 880, tippt: 880, teilt: 880, nk_k_brief: 880, nk_b_rechner: 760, nk_f_kabel: 820, nk_n_schluessel: 820, haus_neu: 1240 };
export const SKIP: Record<string, number> = { nk_h_umzug: 2.4 };
// Until a new clip arrives, this one stands in.
export const STAND_IN: Record<string, string> = { nk_u_beraterin_neu: 'nk_s_beraterin', nk_v_beratung_neu: 'nk_l_beratung', nk_w_lena_buero: 'arme', nk_x_lena_treppe: 'arme', nk_y_wohnung_leer: 'nk_g_leer' };
export const SOURCES: Record<string, string> = {
  '1-11': 'BGB § 556', '1-12': 'BGB § 556', '2-11': 'Verbraucherzentrale', '3-4': 'Betriebskostenverordnung § 1', '3-8': 'Betriebskostenverordnung § 1', '3-10': 'Verbraucherzentrale', '4-3': 'Heizkostenverordnung § 7', '4-4': 'Heizkostenverordnung § 7',
  '4-10': 'Verbraucherzentrale', '4-11': 'Verbraucherzentrale', '4-13': 'CO2-Kostenaufteilungsgesetz § 7', '5-2': 'Verbraucherzentrale', '5-3': 'BGB § 556', '5-4': 'BGB § 556', '5-7': 'Verbraucherzentrale', '5-8': 'Verbraucherzentrale', '5-9': 'Verbraucherzentrale', '6-8': 'Einkommensteuergesetz § 35a', '6-9': 'Einkommensteuergesetz § 35a',
};
