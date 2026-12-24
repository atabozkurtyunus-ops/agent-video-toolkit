// Shot list of the film version. [first line, clip, framing]: n = normal, c = close, 'other clip' = split screen.
// Line numbers follow DREHBUCH-FILM.md (one line per sentence, per scene).
// Clips play at normal speed: a longer line gets more shots, never slow motion. 11.45 = 45 % into line 11, and one more
// than the last line = just after it. 'l' = speaker on the left, 'm' = mirrored on the right, so the two face each other.
// 'k' = mirrored on the left, 'p' = on the right as it is (lip-synced clips are mirrored beforehand).
// A conversation stays in one place: whoever answers is shown where the scene happens. Fourth value: start second.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'nk_p_nachbar_spricht', 'n', 0.4], [1, 'arme', 'n', 0.9], [2, 'haus_neu'], [3, 'vermieter_ruhig', 'n', 0], [4, 'frage'], [6, 'nein', 'n', 2.4], [7, 'kaffee', 'title']],
  1: [[0, 'nk_a_briefkasten'], [2, 'nk_a_briefkasten', 'c'], [3, 'arme', 'n', 1], [4, 'nk_x_lena_treppe'], [5, 'nk_z_nachbar_ruhig', 'k'], [7, 'sync/s1_07_N1', 'l'], [9, 'sync/s1_09_LT', 'p'], [11, 'nk_p_nachbar_spricht', 'l', 1.9], [11.45, 'nk_x_lena_treppe', 'm', 2.95], [11.7, 'nk_p_nachbar_spricht', 'c', 2.6], [12, 'nk_p_nachbar_spricht', 'l', 1.9], [12.82, 'nk_x_lena_treppe', 'm', 2.8], [14, 'nk_p_nachbar_spricht', 'l', 1.65], [15, 'nk_o_nachbar_lacht', 'l', 2.8], [16, 'nk_p_nachbar_spricht', 'c', 0.6], [17, 'nk_a_briefkasten'], [19, 'arme'], [20, 'ordner'], [21, 'nk_b_rechner']],
  2: [[0, 'ordner'], [1, 'nk_b_rechner'], [3, 'ordner'], [4, 'tippt'], [5, 'ueber', 'n', 1.6], [6, 'nk_y_wohnung_leer'], [7, 'frage'], [8, 'nk_q_lena_telefon'], [9, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [10, 'arme'], [12, 'ordner', 'c']],
  3: [[0, 'ordner'], [1, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [3, 'nk_c_heizung'], [4, 'nk_d_handwerker'], [6, 'nk_e_verwaltung'], [7, 'nk_r_vermieter_telefon'], [8, 'nk_q_lena_telefon'], [9, 'nk_f_kabel'], [10, 'tippt'], [11, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [12, 'frage'], [13, 'ordner', 'c']],
  4: [[0, 'klick'], [1, 'nk_v_beratung_neu'], [3, 'nk_u_beraterin_neu', 'l'], [4, 'nk_c_heizung'], [5, 'nk_v_beratung_neu'], [6, 'nk_i_oeltank'], [7, 'nk_u_beraterin_neu', 'l'], [8, 'nk_w_lena_buero', 'm'], [10, 'vermieter_ruhig', 'n', 0], [11, 'haus_neu'], [12, 'nk_u_beraterin_neu', 'l', 0.3], [13, 'nk_u_beraterin_neu', 'c', 0.2], [14, 'nk_w_lena_buero', 'm', 2.5], [15, 'kaffee'], [16, 'teilt'], [18, 'arme', 'n', 1.2]],
  5: [[0, 'nk_w_lena_buero', 'm', 1], [1, 'nk_u_beraterin_neu', 'l'], [2, 'nk_v_beratung_neu'], [4, 'nk_w_lena_buero', 'm', 2.6], [5, 'nk_u_beraterin_neu', 'c'], [6, 'nk_v_beratung_neu'], [7, 'nk_n_schluessel'], [8, 'nk_u_beraterin_neu', 'l'], [9, 'klick'], [10, 'nk_k_brief'], [12, 'nk_k_brief', 'c'], [13, 'frage']],
  6: [[0, 'haus_neu'], [1, 'nk_a_briefkasten'], [2, 'nk_t_lena_freut'], [3, 'nein', 'n', 3], [4, 'nk_o_nachbar_lacht', 'n', 2.9], [5, 'kaffee'], [6, 'ordner'], [7, 'nk_p_nachbar_spricht'], [8.03, 'nk_m_hausmeister'], [9, 'nk_d_handwerker'], [10, 'nk_p_nachbar_spricht']],
  7: [[0, 'zeigt'], [1, 'nk_b_rechner'], [2, 'ordner'], [3, 'nk_k_brief'], [4, 'arme', 'n', 0.2], [6, 'teilt'], [7, 'zeigt'], [8, 'klick'], [9, 'frage'], [10, 'kaffee'], [11, 'teilt', 'n', 0.1]],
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
