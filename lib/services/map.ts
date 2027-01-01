import type { ClinicSection } from '@/lib/clinics/content';

// Карта сценаріїв хабу послуги: «## map: Заголовок» у hub.md, стоїть одразу під hero. Перший абзац – вступ.
//   «### start: …» – з чим людина прийшла: перелік варіантів, абзац – примітка під ним;
//     абзац, що починається з «Телефонуйте 103», має вигляд застереження;
//   «### step: …» – крок до розвилки: один абзац;
//   «### turn: …» – крок, на якому видно сценарій: абзац і фраза про розвилку;
//   «### case: …» – сценарій: один видимий абзац, рядки «- назва: текст» – розкриття;
//   «### end: …» – спільне завершення.
// Підпис над входами – map_start у front matter.

export interface ScenarioMapData {
  title: string;
  intro: string[];
  starts: { title: string; urgent: string[]; options: string[]; notes: string[] }[];
  steps: { title: string; text: string }[];
  turn: { title: string; text: string; question: string };
  cases: { title: string; text: string; details: [string, string][] }[];
  end: { title: string; text: string };
}

export function parseScenarioMap(section: ClinicSection): ScenarioMapData {
  const map: ScenarioMapData = {
    title: section.title,
    intro: section.paragraphs,
    starts: [],
    steps: [],
    turn: { title: '', text: '', question: '' },
    cases: [],
    end: { title: '', text: '' },
  };
  for (const item of section.items) {
    const [, kind, title] = item.title.match(/^(start|step|turn|case|end):\s*(.+)$/) ?? [];
    const { paragraphs, list, fields } = item;
    const details = Object.entries(fields);
    const need = (ok: boolean, what: string) => {
      if (!ok) throw new Error(`Карта сценаріїв: «${item.title}» – ${what}`);
    };
    need(Boolean(kind), 'невідомий тип блоку');
    need(!item.more, '«Далі:» тут не підтримується');
    // readService чистить позначки в абзацах і переліках, а рядки «назва: текст» – ні.
    need(!details.some(([, v]) => v.includes('[УТОЧНИТИ')), 'позначка [УТОЧНИТИ] у рядку розкриття');
    if (kind !== 'start') need(paragraphs.length === (kind === 'turn' ? 2 : 1) && list.length === 0, 'не та кількість абзаців або зайвий перелік');
    if (kind !== 'case') need(details.length === 0, 'рядок «назва: текст» можливий лише в case');
    if (kind === 'start') {
      need(list.length > 0, 'немає варіантів');
      const isUrgent = (p: string) => p.startsWith('Телефонуйте 103');
      map.starts.push({ title, urgent: paragraphs.filter(isUrgent), options: list, notes: paragraphs.filter((p) => !isUrgent(p)) });
    } else if (kind === 'step') map.steps.push({ title, text: paragraphs[0] });
    else if (kind === 'turn') map.turn = { title, text: paragraphs[0], question: paragraphs[1] };
    else if (kind === 'case') {
      need(details.length > 0, 'немає рядків для розкриття');
      map.cases.push({ title, text: paragraphs[0], details });
    } else map.end = { title, text: paragraphs[0] };
  }
  // Сітка на комп'ютері розрахована на чотири сценарії.
  if (!map.starts.length || !map.turn.title || !map.end.title || map.cases.length !== 4) {
    throw new Error('Карта сценаріїв: потрібні start, turn, end і чотири case');
  }
  return map;
}
