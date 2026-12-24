import Accordion from '@/components/frame/Accordion';
import { pair } from '@/lib/services/content';

/** «Джерела» сторінок послуг: рядки .md «назва | адреса». */
export default function SourcesAccordion({ title, list }: { title: string; list: string[] }) {
  return (
    <Accordion size="sm" summary={title}>
      <ul className="space-y-2 text-[15px]">
        {list.map((l) => {
          const [name, href] = pair(l);
          return (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener" className="text-link underline">{name}</a>
            </li>
          );
        })}
      </ul>
    </Accordion>
  );
}
