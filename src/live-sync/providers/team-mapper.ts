import { TeamInfo } from '../../matches/matches.types';
import { TEAMS } from '../../matches/seed-data';

const PALETTE: Array<[string, string]> = [
  ['#0B3D91', '#F5C400'],
  ['#0E5A3E', '#F2C94C'],
  ['#B91C1C', '#FFFFFF'],
  ['#0A4D68', '#F28C28'],
  ['#1D4ED8', '#FFFFFF'],
  ['#15803D', '#FFFFFF'],
  ['#B45309', '#1F2937'],
  ['#334155', '#EA580C'],
  ['#0F766E', '#FACC15'],
  ['#0369A1', '#FFFFFF'],
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function slugifyId(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[\u2018\u2019\u02BB\u02BC']/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'club'
  );
}

export function makeShortName(name: string): string {
  const cleaned = name
    .replace(/\b(fc|fk|pfk|cf|sc|ac|as|cd|ud|club)\b/gi, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0].slice(0, 2) + words[1].slice(0, 1)).toUpperCase();
  }
  return (cleaned || name).replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'CLB';
}

const UZBEK_ALIASES: Record<string, keyof typeof TEAMS> = {
  pakhtakor: 'paxtakor',
  'pakhtakor tashkent': 'paxtakor',
  paxtakor: 'paxtakor',
  nasaf: 'nasaf',
  'nasaf qarshi': 'nasaf',
  'fc nasaf': 'nasaf',
  navbahor: 'navbahor',
  'navbahor namangan': 'navbahor',
  neftchi: 'neftchi',
  'neftchi fergana': 'neftchi',
  'neftchi fargona': 'neftchi',
  okmk: 'okmk',
  agmk: 'okmk',
  'fc okmk': 'okmk',
  'fc agmk': 'okmk',
  bunyodkor: 'bunyodkor',
  'fc bunyodkor': 'bunyodkor',
  andijon: 'andijon',
  andijan: 'andijon',
  'fk andijon': 'andijon',
  sogdiana: 'sogdiyona',
  'sogdiana jizzakh': 'sogdiyona',
  sogdiyona: 'sogdiyona',
  qizilqum: 'qizilqum',
  kyzylkum: 'qizilqum',
  'qizilqum zarafshon': 'qizilqum',
  surxon: 'surxon',
  surkhon: 'surxon',
  'termez surkhon': 'surxon',
  dinamo: 'dinamo',
  'dinamo samarqand': 'dinamo',
  'dinamo samarkand': 'dinamo',
  metallurg: 'metallurg',
  'metallurg bekabad': 'metallurg',
  lokomotiv: 'lokomotiv',
  'lokomotiv tashkent': 'lokomotiv',
  buxoro: 'buxoro',
  bukhara: 'buxoro',
  'buxoro fk': 'buxoro',
  mashal: 'mashal',
  'mashal muborak': 'mashal',
  'mash al': 'mashal',
  qoqon: 'qoqon',
  kokand: 'qoqon',
  'kokand 1912': 'qoqon',
  'fk kokand 1912': 'qoqon',
  xorazm: 'xorazm',
  khorezm: 'xorazm',
  'xorazm urganch': 'xorazm',
  shurtan: 'shurtan',
  shortan: 'shurtan',
};

export function resolveExternalTeam(
  rawName: string,
  options?: { shortName?: string; city?: string; color?: string; altColor?: string },
): TeamInfo {
  const normalized = rawName
    .toLowerCase()
    .replace(/[\u2018\u2019\u02BB\u02BC'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  const aliasKey = UZBEK_ALIASES[normalized];
  if (aliasKey && TEAMS[aliasKey]) {
    return { ...TEAMS[aliasKey] };
  }

  for (const [alias, key] of Object.entries(UZBEK_ALIASES)) {
    if (normalized.includes(alias) && TEAMS[key]) {
      return { ...TEAMS[key] };
    }
  }

  const [primary, secondary] = PALETTE[hashString(rawName) % PALETTE.length];
  const sanitizeHex = (c?: string): string | undefined => {
    if (!c) return undefined;
    const stripped = c.replace(/^#/, '').trim();
    return /^[0-9a-fA-F]{6}$/.test(stripped) ? `#${stripped}` : undefined;
  };

  return {
    id: slugifyId(rawName),
    name: rawName.trim() || 'Unknown FC',
    shortName: options?.shortName?.trim().slice(0, 3).toUpperCase() || makeShortName(rawName),
    city: options?.city?.trim() || 'Xalqaro',
    primaryColor: sanitizeHex(options?.color) || primary,
    secondaryColor: sanitizeHex(options?.altColor) || secondary,
  };
}
