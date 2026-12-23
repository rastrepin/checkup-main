#!/usr/bin/env node
// Перевірка перекладу вікових сторінок (lib/i18n/age-ru.ts): кожен український текст 8 шаблонів і ключів 4p_plan, 6c_clinic_zone
// має переклад у content/i18n/age-pages.ru.json. Немає – попередження в лозі: RU-сторінка покаже цей текст українською.
// Білд не зупиняється: правка українського тексту не має чекати на переклад.
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const dict = JSON.parse(readFileSync('content/i18n/age-pages.ru.json', 'utf8'));
const CYRILLIC = /[А-Яа-яІіЇїЄєҐґ]/;
// Додаткові ключі розділів, яких сайт не читає (lib/content/age-page-texts.ts).
const MD_KEYS = /^(?:eyebrow|h2|lead|why|save_note|disclaimer|sub|nature|catalog_more|catalog_all|catalog_note):\s*(.+)$/gm;
const missing = [];
const need = (text, file) => {
  if (CYRILLIC.test(text) && !Object.hasOwn(dict, text)) missing.push(`${file}: ${text}`);
};

for (const gender of ['female', 'male']) {
  for (const age of ['do-30', 'do-40', '40-50', 'vid-50']) {
    const file = `app/ukr/${gender}-checkup/${age}-rokiv/city-page.tsx`;
    const visit = (node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) need(ts.isJsxText(node) ? node.text.trim() : node.text, file);
      if (ts.isTemplateExpression(node)) need(node.head.text + node.templateSpans.map((s, i) => `{${i}}${s.literal.text}`).join(''), file);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));

    const md = `content/kharkiv/${gender}-${age}-rokiv.md`;
    for (const section of readFileSync(md, 'utf8').split(/^## /m).filter((s) => /^(4p_plan|6c_clinic_zone)\s/.test(s))) {
      for (const [, value] of section.matchAll(MD_KEYS)) [JSON.parse(value)].flat().forEach((text) => need(text, md));
    }
  }
}

if (missing.length > 0) {
  console.warn(`\n[check-age-ru] Немає російського перекладу (${missing.length}) у content/i18n/age-pages.ru.json:`);
  for (const m of missing) console.warn('  - ' + m);
} else {
  console.log('[check-age-ru] Переклад вікових сторінок повний.');
}
