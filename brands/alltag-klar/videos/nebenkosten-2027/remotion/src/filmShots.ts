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
  0: [[0, 'nk_z_nachbar_ruhig', 'n', 1], [1, 'arme', 'n', 0.9], [2, 'haus_neu'], [3, 'vermieter_ruhig', 'n', 0], [4, 'frage'], [6, 'nein', 'n', 2.4], [7, 'kaffee', 'title']],
  1: [[0, 'nk_a_briefkasten'], [2, 'arme', 'n', 0.4], [4, 'nk_x_lena_treppe', 'w'], [5, 'nk_z_nachbar_ruhig', 'k'], [7, 'sync/s1_07_N1', 'l'], [9, 'nk_z_nachbar_ruhig', 'n', 0], [11, 'sync/s1_11_N2', 'l'], [11.45, 'nk_x_lena_treppe', 'w', 1.3], [12, 'sync/s1_12_N1', 'l'], [13, 'nk_z_nachbar_ruhig', 'k', 2.4], [14, 'sync/s1_14_N3', 'l'], [17, 'nk_a_briefkasten', 'n', 0.3], [18, 'arme', 'n', 0.4], [20, 'ordner']],
  2: [[0, 'nk_b_rechner'], [2, 'tippt'], [4, 'ordner', 'c'], [5, 'ueber', 'n', 1.6], [6, 'nk_y_wohnung_leer'], [7, 'frage'], [8, 'nk_q_ruhig'], [9, 'nk_q_ruhig', 'sync/s2_09_V'], [10, 'sync/s2_10_LP'], [11, 'nk_y_wohnung_leer', 'c'], [12, 'nk_q_ruhig', 'c', 0.4]],
  3: [[0, 'sync/s3_00_LP'], [1, 'nk_q_ruhig', 'sync/s3_01_V'], [3, 'sync/s3_03_LP'], [4.4, 'nk_d_handwerker'], [6, 'nk_e_verwaltung'], [7, 'nk_q_ruhig', 'sync/s3_07_V'], [8, 'sync/s3_08_LP2'], [9.3, 'nk_f_kabel'], [10.2, 'sync/s3_08_LP2'], [11, 'sync/s3_11_V'], [12, 'nk_q_ruhig', 'c', 1.7], [13, 'ordner']],
  4: [[0, 'tippt'], [1, 'nk_v_beratung_neu'], [3, 'sync/s4_03_B1', 'l'], [4.4, 'nk_c_heizung'], [5, 'sync/s4_03_B1', 'l'], [6, 'nk_i_oeltank'], [7, 'sync/s4_03_B1', 'l'], [8, 'ordner', 'c'], [10, 'sync/s4_10_B2', 'l'], [11, 'haus_neu'], [12, 'sync/s4_10_B2', 'l'], [13, 'nk_v_beratung_neu', 'n', 0.6], [14, 'nk_v_beratung_neu', 'c', 3], [15, 'kaffee'], [16, 'teilt'], [18, 'arme', 'n', 1.2]],
  5: [[0, 'nk_v_beratung_neu', 'n', 0], [1, 'sync/s5_01_B1', 'l'], [2, 'nk_v_beratung_neu', 'n', 2.4], [3, 'sync/s5_01_B1', 'l'], [4, 'nk_v_beratung_neu', 'c', 0.2], [5, 'sync/s5_05_B2', 'l'], [7, 'nk_n_schluessel'], [8, 'nk_k_brief', 'c'], [9, 'zeigt'], [10, 'nk_k_brief'], [12, 'ueber', 'n', 1.6], [13, 'frage']],
  6: [[0, 'haus_neu'], [1, 'nk_a_briefkasten', 'c', 0.3], [2, 'ordner', 'n', 1.5], [3, 'nk_t_lena_freut'], [4, 'sync/s6_04_N3', 'l'], [5, 'kaffee'], [6, 'tippt'], [7, 'sync/s6_07_N1', 'l'], [8.03, 'nk_m_hausmeister'], [8.75, 'sync/s6_07_N1', 'l'], [9.3, 'nk_d_handwerker'], [10, 'sync/s6_07_N1', 'l']],
  7: [[0, 'zeigt'], [1, 'ordner'], [3, 'nk_k_brief'], [4, 'frage'], [6, 'tippt'], [7, 'arme'], [8, 'zeigt'], [9, 'frage'], [10, 'tippt'], [11, 'kaffee']],
};
// Faces stay calm and fit the matter: no shock (flur), no roaring laugh (first 2.8 s of nk_o), no raised fists (froh).
// Vertical crop: 0 keeps the top of the clip, 1 the bottom. First number normal, second close.
export const CROP: Record<string, [number, number]> = {
  nk_a_briefkasten: [0.42, 0.76], nk_b_rechner: [0.8, 0.72], nk_f_kabel: [0.88, 0.95], nk_n_schluessel: [0.88, 0.95], nk_u_beraterin_neu: [0.36, 0.33], nk_w_lena_buero: [0.36, 0.33], nk_x_lena_treppe: [0.38, 0.35], nk_k_brief: [0.55, 0.7], nk_m_hausmeister: [0.25, 0.3], nk_d_handwerker: [0.3, 0.3],
  vermieter_ruhig: [0.45, 0.4], nk_z_nachbar_ruhig: [0.38, 0.34], nk_c_heizung: [0.45, 0.5], nk_v_beratung_neu: [0.52, 0.5], haus_neu: [0.06, 0.1], nk_y_wohnung_leer: [0.55, 0.5], nk_i_oeltank: [0.6, 0.6], ordner: [0.45, 0.5], vermieter: [0.45, 0.4], nk_e_verwaltung: [0.5, 0.5], flur: [0.42, 0.4],
};
// Narrower than usual, so the thing on the table stays in the picture.
export const WIDTH: Record<string, number> = { nk_f_kabel: 820, nk_n_schluessel: 820, nk_b_rechner: 880, haus_neu: 1240 };
export const SKIP: Record<string, number> = { nk_h_umzug: 2.4 };
// Until a new clip arrives, this one stands in.
export const STAND_IN: Record<string, string> = { nk_u_beraterin_neu: 'nk_s_beraterin', nk_v_beratung_neu: 'nk_l_beratung', nk_w_lena_buero: 'arme', nk_x_lena_treppe: 'arme', nk_y_wohnung_leer: 'nk_g_leer' };
export const SOURCES: Record<string, string> = {
  '1-11': 'BGB § 556', '1-12': 'BGB § 556', '2-11': 'Verbraucherzentrale', '3-4': 'Betriebskostenverordnung § 1', '3-8': 'Betriebskostenverordnung § 1', '3-10': 'Verbraucherzentrale', '4-4': 'Heizkostenverordnung § 7',
  '4-10': 'Verbraucherzentrale', '4-11': 'Verbraucherzentrale', '4-13': 'CO2-Kostenaufteilungsgesetz § 7', '5-1': 'Verbraucherzentrale', '5-3': 'BGB § 556', '5-6': 'Verbraucherzentrale', '5-7': 'Verbraucherzentrale', '5-8': 'Verbraucherzentrale', '6-8': 'Einkommensteuergesetz § 35a', '6-9': 'Einkommensteuergesetz § 35a',
};
