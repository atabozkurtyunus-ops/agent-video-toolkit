// Shot list of the film version. [first line, clip, framing]: n = normal, c = close, 'other clip' = split screen.
// Line numbers follow DREHBUCH-FILM.md (one line per sentence, per scene).
// A conversation stays in one place: whoever answers is shown where the scene happens. Fourth value: start second.
export type Shot = [number, string, string?, number?];
export const SHOTS: Record<number, Shot[]> = {
  0: [[0, 'nk_o_nachbar_lacht'], [1, 'ueber', 'c'], [2, 'haus_neu'], [3, 'vermieter'], [4, 'frage'], [6, 'nk_t_lena_freut'], [7, 'kaffee', 'title']],
  1: [[0, 'nk_a_briefkasten'], [2, 'nk_a_briefkasten', 'c'], [3, 'ueber'], [4, 'flur'], [5, 'nk_o_nachbar_lacht'], [7, 'nk_o_nachbar_lacht', 'c'], [9, 'flur', 'c', 2.4], [11, 'nk_p_nachbar_spricht'], [12, 'nk_p_nachbar_spricht', 'c', 2], [13, 'flur', 'c', 0.4], [14, 'nk_p_nachbar_spricht'], [15, 'nk_o_nachbar_lacht'], [17, 'nk_a_briefkasten'], [19, 'arme'], [20, 'ordner'], [21, 'nk_b_rechner']],
  2: [[0, 'ordner'], [1, 'nk_b_rechner'], [3, 'ordner'], [4, 'tippt'], [5, 'ueber', 'c'], [6, 'nk_g_leer'], [7, 'frage'], [8, 'nk_q_lena_telefon'], [9, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [10, 'arme'], [12, 'ordner', 'c']],
  3: [[0, 'ordner'], [1, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [3, 'nk_c_heizung'], [4, 'nk_d_handwerker'], [6, 'nk_e_verwaltung'], [7, 'nk_r_vermieter_telefon'], [8, 'nk_q_lena_telefon'], [9, 'nk_f_kabel'], [10, 'tippt'], [11, 'nk_q_lena_telefon', 'nk_r_vermieter_telefon'], [12, 'frage'], [13, 'ordner', 'c']],
  4: [[0, 'klick'], [1, 'nk_l_beratung'], [3, 'nk_s_beraterin'], [4, 'nk_c_heizung'], [5, 'nk_l_beratung'], [6, 'nk_i_oeltank'], [7, 'nk_s_beraterin'], [8, 'nk_l_beratung', 'r'], [10, 'vermieter'], [11, 'haus_neu'], [12, 'nk_s_beraterin'], [14, 'nk_l_beratung', 'r', 2.5], [15, 'kaffee'], [16, 'teilt'], [18, 'flur']],
  5: [[0, 'nk_l_beratung', 'r', 1], [1, 'nk_s_beraterin'], [2, 'nk_l_beratung'], [4, 'nk_l_beratung', 'r', 3], [5, 'nk_s_beraterin', 'c'], [6, 'nk_l_beratung'], [7, 'nk_n_schluessel'], [8, 'nk_s_beraterin', 'n', 1.5], [9, 'klick'], [10, 'nk_k_brief'], [12, 'nk_k_brief', 'c'], [13, 'frage']],
  6: [[0, 'haus_neu'], [1, 'nk_a_briefkasten'], [2, 'nk_t_lena_freut'], [3, 'froh'], [4, 'nk_o_nachbar_lacht'], [5, 'kaffee'], [6, 'ordner'], [7, 'nk_p_nachbar_spricht'], [8, 'nk_m_hausmeister'], [9, 'nk_d_handwerker'], [10, 'nk_p_nachbar_spricht']],
  7: [[0, 'zeigt'], [1, 'nk_b_rechner'], [2, 'ordner'], [3, 'nk_k_brief'], [4, 'kaffee'], [6, 'teilt'], [7, 'zeigt'], [8, 'klick'], [9, 'frage'], [10, 'froh']],
};
// Vertical crop: 0 keeps the top of the clip, 1 the bottom. First number normal, second close.
export const CROP: Record<string, [number, number]> = {
  nk_a_briefkasten: [0.42, 0.76], nk_b_rechner: [0.8, 0.72], nk_f_kabel: [0.88, 0.95], nk_n_schluessel: [0.88, 0.95], nk_s_beraterin: [0.62, 0.52], nk_k_brief: [0.55, 0.7], nk_m_hausmeister: [0.25, 0.3], nk_d_handwerker: [0.3, 0.3],
  nk_c_heizung: [0.45, 0.5], nk_l_beratung: [0.6, 0.6], haus_neu: [0.06, 0.1], nk_g_leer: [0.5, 0.5], nk_i_oeltank: [0.6, 0.6], ordner: [0.45, 0.5], vermieter: [0.45, 0.4], nk_e_verwaltung: [0.5, 0.5], flur: [0.42, 0.4],
};
// Narrower than usual, so the thing on the table stays in the picture.
export const WIDTH: Record<string, number> = { nk_f_kabel: 820, nk_n_schluessel: 820, nk_b_rechner: 880, haus_neu: 1240 };
export const SKIP: Record<string, number> = { nk_h_umzug: 2.4 };
// Until a new clip arrives, this one stands in.
export const STAND_IN: Record<string, string> = { nk_o_nachbar_lacht: 'nk_m_hausmeister', nk_p_nachbar_spricht: 'nk_m_hausmeister', nk_q_lena_telefon: 'droht', nk_r_vermieter_telefon: 'vermieter', nk_s_beraterin: 'nk_l_beratung', nk_t_lena_freut: 'froh' };
export const SOURCES: Record<string, string> = {
  '1-11': 'BGB § 556', '1-12': 'BGB § 556', '2-11': 'Verbraucherzentrale', '3-4': 'Betriebskostenverordnung § 1', '3-8': 'Betriebskostenverordnung § 1', '3-10': 'Verbraucherzentrale', '4-4': 'Heizkostenverordnung § 7',
  '4-10': 'Verbraucherzentrale', '4-11': 'Verbraucherzentrale', '4-13': 'CO2-Kostenaufteilungsgesetz § 7', '5-1': 'Verbraucherzentrale', '5-3': 'BGB § 556', '5-6': 'Verbraucherzentrale', '5-7': 'Verbraucherzentrale', '5-8': 'Verbraucherzentrale', '6-8': 'Einkommensteuergesetz § 35a', '6-9': 'Einkommensteuergesetz § 35a',
};
