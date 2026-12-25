import { ROUTE_KINDS, type RouteKind, type RouteStage } from '@/components/hub/patient-route';
import type { ClinicSection } from '@/lib/clinics/content';

// Маршрут хабу послуги (ui-kit §6.15, §6.17 п.19): «## route: Заголовок» у hub.md.
// Рядок «- крок | речення | #якір #якір»: кроки йдуть у порядку набору route_kind, якорі – розділи цієї сторінки.
// Текст під «Детальніше» – необов'язковий підрозділ «### <назва кроку>» з абзацами. «### forks:» – окремий розділ сторінки.

export function parseRoute(
  section: ClinicSection,
  kind: string,
  anchorTitle: (id: string) => string | undefined,
): { kind: RouteKind; stages: RouteStage[] } {
  if (kind !== 'surgery' && kind !== 'procedure') throw new Error(`Маршрут: route_kind має бути surgery або procedure, а не «${kind}»`);
  const { order } = ROUTE_KINDS[kind];
  if (section.list.length !== order.length) throw new Error(`Маршрут: для ${kind} потрібно кроків: ${order.length}`);
  return {
    kind,
    stages: section.list.map((row, i) => {
      const [title, summary, anchors] = row.split('|').map((v) => v.trim());
      if (!summary) throw new Error(`Маршрут: немає речення в рядку «${row}»`);
      return {
        id: order[i],
        title,
        summary,
        details: section.items.find((item) => item.title === title)?.paragraphs,
        links: (anchors ?? '').split(/\s+/).filter(Boolean).map((href) => {
          const label = anchorTitle(href.replace('#', ''));
          if (!label) throw new Error(`Маршрут: на сторінці немає розділу ${href}`);
          return { label, href };
        }),
      };
    }),
  };
}
