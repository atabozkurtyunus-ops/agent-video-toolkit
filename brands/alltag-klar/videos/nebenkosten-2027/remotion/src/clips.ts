// One clip per picture: chapter card first (chapters 1 to 6), then every beat of episode.ts in order.
// The same name twice in a row plays on. nk_* are made for this video, the rest are Lena's stock clips.
export const CLIPS: Record<number, string[]> = {
  0: ['nk_a_briefkasten', 'ueber', 'froh', 'zeigt', 'kaffee', 'ordner', 'ordner', 'nk_b_rechner', 'nk_b_rechner'],
  1: ['nk_a_briefkasten', 'ordner', 'ordner', 'vermieter', 'nk_a_briefkasten', 'flur', 'froh', 'arme', 'vermieter', 'nk_b_rechner', 'kaffee', 'nk_k_brief'],
  2: ['nk_b_rechner', 'tippt', 'nk_b_rechner', 'ordner', 'frage', 'ordner', 'nk_h_umzug', 'tippt', 'nk_g_leer', 'nk_g_leer'],
  3: ['nein', 'nk_d_handwerker', 'nk_c_heizung', 'nk_d_handwerker', 'nk_d_handwerker', 'nk_e_verwaltung', 'nk_e_verwaltung', 'nk_f_kabel', 'nk_f_kabel', 'ordner', 'nk_k_brief'],
  4: ['nk_c_heizung', 'nk_c_heizung', 'nk_b_rechner', 'frage', 'nk_i_oeltank', 'ordner', 'vermieter', 'nk_j_altbau', 'ueber', 'froh', 'kaffee', 'teilt', 'klick'],
  5: ['zeigt', 'ordner', 'tippt', 'nk_k_brief', 'zeigt', 'kaffee', 'nein', 'ueber', 'nk_n_schluessel', 'klick', 'frage', 'nk_l_beratung', 'ordner'],
  6: ['froh', 'ordner', 'froh', 'nk_m_hausmeister', 'nk_m_hausmeister', 'tippt', 'klick'],
};
// Seconds to skip at the start (the box in nk_h bends in its first two seconds).
export const SKIP: Record<string, number> = { nk_h_umzug: 2.4 };
// Close: [sentence, clip]
export const CLOSE: [number, string][] = [[0, 'ordner'], [2, 'nein'], [3, 'nk_c_heizung'], [4, 'nk_k_brief'], [5, 'zeigt'], [6, 'kaffee'], [7, 'klick'], [8, 'frage'], [9, 'froh']];
