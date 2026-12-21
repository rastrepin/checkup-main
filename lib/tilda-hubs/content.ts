import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Структура content/tilda-hubs/<key>.json (знімок Tilda, дослівно).
// lines: [роль, текст, href?]; ролі: h2, h3, lead, p, li, q (питання), a (відповідь), td.
export type TildaLine = [string, string] | [string, string, string];

export interface TildaSection {
  rec: string;
  type: string;
  lines?: TildaLine[];
  table?: string[][];
}

export interface TildaHubContent {
  key: string;
  path: string;
  title: string;
  description: string | null;
  og_image: string | null;
  breadcrumbs: string[][];
  h1: string;
  hero_rest: TildaLine[];
  sections: TildaSection[];
  updated: string | null;
  source: string;
}

export function loadTildaHub(key: string): TildaHubContent {
  const raw = readFileSync(join(process.cwd(), 'content', 'tilda-hubs', `${key}.json`), 'utf8');
  return JSON.parse(raw) as TildaHubContent;
}
