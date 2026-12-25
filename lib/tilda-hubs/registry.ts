// Хаби вагітності, колоноскопії і зору – перенос з Tilda (крок 1, задача TASK-EXEC-hubs-pregnancy-colonoscopy-vision-2026-12-21).
// Тексти – дослівно з Tilda (content/tilda-hubs/<key>.json, знімок 21.12.2026). Нових текстів немає.
// Дані клінік (картки програм, адреси, лікарі) з Tilda не переносяться: вони приходять з бази (checkup_programs),
// коли Дует внесе клініку. Заявки – без клініки, тобто в контрольний чат (етап 1 міграції).

export type TildaHubKind = 'planning' | 'pregnancy' | 'colonoscopy' | 'vision' | 'colonoscopy-guide';

export interface TildaHubEntry {
  key: string;
  path: string;
  kind: TildaHubKind;
  /** clinics.city у базі; null – сторінка без міста. */
  dbCity: string | null;
  /** Ключ меню шапки (lib/nav/header.ts); null – загальне меню. */
  headerCity: string | null;
}

export const TILDA_HUBS: readonly TildaHubEntry[] = [
  { key: 'akusherstvo--planirovanie-beremennosti--kiev', path: '/ukr/akusherstvo/planirovanie-beremennosti/kiev', kind: 'planning', dbCity: 'kyiv', headerCity: 'kiev' },
  { key: 'akusherstvo--planirovanie-beremennosti--lviv', path: '/ukr/akusherstvo/planirovanie-beremennosti/lviv', kind: 'planning', dbCity: 'lviv', headerCity: 'lviv' },
  { key: 'akusherstvo--planirovanie-beremennosti--odesa', path: '/ukr/akusherstvo/planirovanie-beremennosti/odesa', kind: 'planning', dbCity: 'odesa', headerCity: 'odesa' },
  { key: 'akusherstvo--planirovanie-beremennosti--poltava', path: '/ukr/akusherstvo/planirovanie-beremennosti/poltava', kind: 'planning', dbCity: 'poltava', headerCity: 'poltava' },
  { key: 'akusherstvo--planuvannia-vahitnosti--khmelnytskyi', path: '/ukr/akusherstvo/planuvannia-vahitnosti/khmelnytskyi', kind: 'planning', dbCity: 'khmelnytskyi', headerCity: null },
  { key: 'materynstvo--planuvannya-vahitnosti--cherkasy', path: '/ukr/materynstvo/planuvannya-vahitnosti/cherkasy', kind: 'planning', dbCity: 'cherkasy', headerCity: 'cherkasy' },
  { key: 'materynstvo--planuvannya-vahitnosti--dnipro', path: '/ukr/materynstvo/planuvannya-vahitnosti/dnipro', kind: 'planning', dbCity: 'dnipro', headerCity: 'dnipro' },
  { key: 'materynstvo--planuvannya-vahitnosti--kharkiv', path: '/ukr/materynstvo/planuvannya-vahitnosti/kharkiv', kind: 'planning', dbCity: 'kharkiv', headerCity: 'kharkiv' },
  { key: 'materynstvo--chernigiv--planuvannya-vahitnosti', path: '/ukr/materynstvo/chernigiv/planuvannya-vahitnosti', kind: 'planning', dbCity: 'chernigiv', headerCity: null },
  { key: 'materynstvo--vahitnist--kyiv', path: '/ukr/materynstvo/vahitnist/kyiv', kind: 'pregnancy', dbCity: 'kyiv', headerCity: 'kiev' },
  { key: 'materynstvo--vahitnist--vinnytsia', path: '/ukr/materynstvo/vahitnist/vinnytsia', kind: 'pregnancy', dbCity: 'vinnytsia', headerCity: 'vinnytsia' },
  { key: 'materynstvo--vahitnist--khmelnytskyi', path: '/ukr/materynstvo/vahitnist/khmelnytskyi', kind: 'pregnancy', dbCity: 'khmelnytskyi', headerCity: null },
  { key: 'kolonoskopiya--kyiv', path: '/ukr/kolonoskopiya/kyiv', kind: 'colonoscopy', dbCity: 'kyiv', headerCity: 'kiev' },
  { key: 'kolonoskopiya--kharkiv', path: '/ukr/kolonoskopiya/kharkiv', kind: 'colonoscopy', dbCity: 'kharkiv', headerCity: 'kharkiv' },
  { key: 'kolonoskopiya--dnipro', path: '/ukr/kolonoskopiya/dnipro', kind: 'colonoscopy', dbCity: 'dnipro', headerCity: 'dnipro' },
  { key: 'kolonoskopiya--odesa', path: '/ukr/kolonoskopiya/odesa', kind: 'colonoscopy', dbCity: 'odesa', headerCity: 'odesa' },
  { key: 'kolonoskopiya--poltava', path: '/ukr/kolonoskopiya/poltava', kind: 'colonoscopy', dbCity: 'poltava', headerCity: 'poltava' },
  { key: 'screening--kolonoskopiya', path: '/ukr/screening/kolonoskopiya', kind: 'colonoscopy-guide', dbCity: null, headerCity: null },
  { key: 'perevirka-zoru--kiev', path: '/ukr/perevirka-zoru/kiev', kind: 'vision', dbCity: 'kyiv', headerCity: 'kiev' },
  { key: 'perevirka-zoru--lviv', path: '/ukr/perevirka-zoru/lviv', kind: 'vision', dbCity: 'lviv', headerCity: 'lviv' },
  { key: 'perevirka-zoru--kharkiv', path: '/ukr/perevirka-zoru/kharkiv', kind: 'vision', dbCity: 'kharkiv', headerCity: 'kharkiv' },
];

export function tildaHub(key: string): TildaHubEntry {
  const e = TILDA_HUBS.find((h) => h.key === key);
  if (!e) throw new Error(`tilda-hub: невідомий ключ ${key}`);
  return e;
}

/** Які програми клінік з бази показує хаб (за назвою програми). */
export const OFFER_NAME_RX: Record<TildaHubKind, RegExp | null> = {
  planning: /(планування|підготовка до) вагітності|перед вагітністю/i,
  pregnancy: /ведення вагітності/i,
  colonoscopy: /колоноскоп/i,
  vision: /перевірка зору|діагностика зору|офтальмолог/i,
  'colonoscopy-guide': null,
};
