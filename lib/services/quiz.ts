import type { ClinicSection } from '@/lib/clinics/content';

// Квіз хабу послуги. Розділ «## quiz: Назва» у hub.md:
//   абзац – вступ;
//   «### Питання?», абзац «Можна обрати кілька.» – кілька відповідей;
//   «- варіант | назва в результаті | що важливо | що спитати | лікар» – п'ята частина: «лікар» – рішення лише за лікарем,
//   «нічого» – знімає інші відповіді, третя частина показується абзацом; лише «- варіант» – у результат не йде;
//   «### result: Заголовок» і абзаци під списком; «### doctor:» і «### own:» – заголовки двох частин результату.

export interface QuizOption { label: string; name: string; matters: string; ask: string; kind: 'doctor' | 'own' | 'none' }
export interface QuizQuestion { title: string; hint: string | null; multi: boolean; options: QuizOption[] }
export interface ServiceQuizContent {
  title: string;
  intro: string[];
  questions: QuizQuestion[];
  result: { title: string; paragraphs: string[] };
  doctorTitle: string;
  ownTitle: string;
}

const KIND: Record<string, QuizOption['kind']> = { '': 'own', лікар: 'doctor', нічого: 'none' };

function option(line: string): QuizOption {
  const [label, name = '', matters = '', ask = '', kind = ''] = line.split('|').map((v) => v.trim());
  if (!KIND[kind]) throw new Error(`Квіз: невідома позначка «${kind}» у рядку «${line}»`);
  return { label, name, matters, ask, kind: KIND[kind] };
}

export function parseQuiz(section: ClinicSection): ServiceQuizContent {
  const special = (key: string) => {
    const item = section.items.find((i) => i.title.startsWith(`${key}:`));
    if (!item) throw new Error(`Квіз: немає «### ${key}:»`);
    return { title: item.title.slice(key.length + 1).trim(), paragraphs: item.paragraphs };
  };
  return {
    title: section.title,
    intro: section.paragraphs,
    questions: section.items
      .filter((i) => !/^(result|doctor|own):/.test(i.title))
      .map((i) => ({ title: i.title, hint: i.paragraphs[0] ?? null, multi: i.paragraphs.length > 0, options: i.list.map(option) })),
    result: special('result'),
    doctorTitle: special('doctor').title,
    ownTitle: special('own').title,
  };
}
