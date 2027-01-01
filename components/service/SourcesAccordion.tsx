import Accordion from '@/components/frame/Accordion';
import { pair } from '@/lib/services/content';

/** «Джерела» сторінок послуг: рядки .md «назва | адреса» або «назва» без адреси (книга). */
export default function SourcesAccordion({ title, list }: { title: string; list: string[] }) {
  return (
    <Accordion size="sm" summary={title}>
      <ul className="space-y-2 text-[15px]">
        {list.map((l) => {
          const [name, href] = pair(l);
          return (
            <li key={name}>
              {href ? <a href={href} target="_blank" rel="noopener" className="text-link underline">{name}</a> : <span className="text-text-secondary">{name}</span>}
            </li>
          );
        })}
      </ul>
    </Accordion>
  );
}
