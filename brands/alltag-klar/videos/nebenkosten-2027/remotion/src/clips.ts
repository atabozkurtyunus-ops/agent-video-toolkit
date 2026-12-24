// One clip per picture: chapter card first (chapters 1 to 6), then every beat of episode.ts in order.
// The same name twice in a row plays on. nk_* are made for this video, the rest are Lena's stock clips.
export const CLIPS: Record<number, string[]> = {
  0: ['nk_a_briefkasten', 'ueber', 'froh', 'zeigt', 'kaffee', 'ordner', 'ordner', 'teilt', 'zeigt'],
  1: ['nk_a_briefkasten', 'ordner', 'ordner', 'vermieter', 'nk_a_briefkasten', 'flur', 'froh', 'arme', 'vermieter', 'nk_b_rechner', 'kaffee', 'nk_k_brief'],
  2: ['nk_b_rechner', 'klick', 'nk_b_rechner', 'ordner', 'frage', 'ordner', 'nk_h_umzug', 'klick', 'nk_g_leer', 'nk_g_leer'],
  3: ['arme', 'nk_d_handwerker', 'nk_c_heizung', 'nk_d_handwerker', 'nk_d_handwerker', 'nk_e_verwaltung', 'nk_e_verwaltung', 'nk_f_kabel', 'nk_f_kabel', 'ordner', 'nk_k_brief'],
  4: ['nk_c_heizung', 'nk_c_heizung', 'nk_b_rechner', 'frage', 'nk_i_oeltank', 'ordner', 'vermieter', 'nk_j_altbau', 'ueber', 'froh', 'kaffee', 'teilt', 'klick'],
  5: ['zeigt', 'ordner', 'tippt', 'nk_k_brief', 'zeigt', 'kaffee', 'arme', 'ueber', 'nk_n_schluessel', 'klick', 'frage', 'nk_l_beratung', 'ordner'],
  6: ['froh', 'ordner', 'teilt', 'nk_m_hausmeister', 'nk_m_hausmeister', 'tippt', 'nk_k_brief'],
  8: ['nk_a_briefkasten', 'nk_a_briefkasten', 'ueber', 'nk_n_schluessel', 'ordner', 'zeigt', 'froh', 'kaffee'],
  9: ['vermieter', 'nk_a_briefkasten', 'frage', 'nein', 'nk_c_heizung', 'nk_d_handwerker', 'arme', 'zeigt'],
};
// Seconds to skip at the start (the box in nk_h bends in its first two seconds).
export const SKIP: Record<string, number> = { nk_h_umzug: 2.4 };
// Where the tall clip is cut: 0 keeps its top, 1 its bottom (default 0.62).
export const TOP: Record<string, number> = { nk_m_hausmeister: 0.25, nk_l_beratung: 0.7, nk_n_schluessel: 0.71 };
// Close: [sentence, clip]
export const CLOSE: [number, string][] = [[0, 'ordner'], [1, 'nk_b_rechner'], [2, 'arme'], [3, 'nk_c_heizung'], [4, 'nk_k_brief'], [5, 'zeigt'], [6, 'kaffee'], [7, 'klick'], [8, 'frage'], [9, 'froh']];
