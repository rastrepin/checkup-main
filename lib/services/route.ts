import { ROUTE_KINDS, type RouteKind, type RouteStage } from '@/components/hub/patient-route';
import type { ClinicSection } from '@/lib/clinics/content';

// Маршрут хабу послуги (ui-kit §6.15, §6.17 п.19): «## route: Заголовок» у hub.md, перший абзац – вступ.
//   «### <назва етапу>» – етапи в порядку набору route_kind: абзац видно завжди, абзаци після «Далі:» – «Детальніше»;
//   «### urgent: Заголовок» і перелік – «Телефонуйте 103» етапу, що стоїть перед ним;
//   «### choice: Питання» і рядки «- відповідь | текст» – вибір усередині цього ж етапу.
// «### forks:» – окремий розділ сторінки, не етап.

export function parseRoute(section: ClinicSection, kind: string): { kind: RouteKind; stages: RouteStage[] } {
  if (kind !== 'surgery' && kind !== 'procedure') throw new Error(`Маршрут: route_kind має бути surgery або procedure, а не «${kind}»`);
  const { order } = ROUTE_KINDS[kind];
  const stages: RouteStage[] = [];
  for (const { title, paragraphs, list, more } of section.items) {
    const special = title.match(/^(urgent|choice|forks):\s*(.+)$/);
    if (special?.[1] === 'forks') continue;
    if (special) {
      const stage = stages.at(-1);
      if (!stage || list.length === 0) throw new Error(`Маршрут: «${title}» потребує етапу перед собою і переліку`);
      if (special[1] === 'urgent') stage.urgent = { title: special[2], list };
      else {
        stage.choice = {
          title: special[2],
          options: list.map((row) => {
            const [label, text] = row.split(' | ');
            if (!text) throw new Error(`Маршрут: немає тексту відповіді в рядку «${row}»`);
            return { label, text };
          }),
        };
      }
      continue;
    }
    const details = (more ?? []).map((block) => {
      if (typeof block !== 'string') throw new Error(`Маршрут: у «Детальніше» етапу «${title}» підтримуються лише абзаци`);
      return block;
    });
    if (paragraphs.length !== 1) throw new Error(`Маршрут: етап «${title}» має один видимий абзац`);
    stages.push({ id: order[stages.length], title, summary: paragraphs[0], details });
  }
  if (stages.length !== order.length) throw new Error(`Маршрут: для ${kind} потрібно етапів: ${order.length}`);
  return { kind, stages };
}
