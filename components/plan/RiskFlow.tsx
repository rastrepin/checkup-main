// Ризик-флоу «Мого плану» (my-plan §7): заголовок, фактори, картки досліджень. Спільний для сторінки міста і сторінки без міста (§13.1).

import type { AgeSegment, PlanGender } from '@/lib/plan/age-groups';
import { AGE_GROUPS, groupGenRu } from '@/lib/plan/age-groups';
import type { PlanExam, PlanRiskFactor } from '@/lib/plan/data';
import type { AddSource } from '@/lib/plan/state';
import type { SiteLang } from '@/lib/nav/header';
import { groupText, planT } from '@/lib/plan/texts';
import ExamCard from './ExamCard';

export default function RiskFlow({
  gender,
  seg,
  exams,
  risk,
  factors,
  added,
  price,
  flipped,
  onFactor,
  onToggle,
  onFlip,
  lang = 'uk',
}: {
  gender: PlanGender;
  seg: AgeSegment;
  exams: Record<string, PlanExam>;
  risk: PlanRiskFactor[];
  factors: string[];
  added: Record<string, AddSource>;
  /** Рядок ціни картки; без міста – завжди null. */
  price: (slug: string) => { text: string; strong: boolean } | null;
  flipped: string | null;
  onFactor: (code: string) => void;
  onToggle: (slug: string) => void;
  onFlip: (key: string, slug: string, open: boolean) => void;
  lang?: SiteLang;
}) {
  const T = planT(lang);
  const riskSlugs = [...new Set(risk.filter((f) => factors.includes(f.code)).flatMap((f) => f.slugs))].filter((s) => exams[s]);

  return (
    <>
      <h3 className="text-[22px] font-bold text-ink">{T.riskTitle}</h3>
      {risk.length === 0 ? (
        <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">
          {T.riskNone(lang === 'ru' ? groupGenRu(gender, seg) : groupText(gender, AGE_GROUPS[seg].label))}
        </p>
      ) : (
        <>
          <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">{T.riskLead}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {risk.map((f) => {
              const on = factors.includes(f.code);
              return (
                <button
                  key={f.code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onFactor(f.code)}
                  className={`inline-flex items-center justify-start text-left min-h-11 px-[14px] py-[10px] rounded-[var(--radius-md)] border-[1.5px] text-[14px] leading-snug ${
                    on ? 'border-link bg-brand-primary-soft text-link font-semibold' : 'border-[var(--border)] bg-white text-ink'
                  }`}
                >
                  {f.name}
                </button>
              );
            })}
          </div>
          {riskSlugs.length > 0 && (
            <div className="mt-5 grid gap-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
              {riskSlugs.map((s) => (
                <ExamCard
                  key={s}
                  exam={exams[s]}
                  lang={lang}
                  idPrefix="risk"
                  price={price(s)}
                  added={Boolean(added[s])}
                  onToggle={() => onToggle(s)}
                  flipped={flipped === `risk:${s}`}
                  onFlip={(o) => onFlip(`risk:${s}`, s, o)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
