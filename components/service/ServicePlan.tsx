import type { OfferPlan, PlanRow, ScenarioKey, ServicePlanTexts } from '@/lib/services/plan';

// Склад і бюджет сценарію в картці клініки (ui-kit §6.17 п.20). Рядки всіх сценаріїв є в HTML, зайві приховано.
// Тексти – hub.md («## scenarios:») і offers.md; формат – lib/services/plan.ts.

const LABEL = 'text-[14px] font-semibold text-ink';
const CHIP =
  'inline-flex min-h-11 cursor-pointer items-center px-4 rounded-[var(--radius-pill)] border-[1.5px] text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--link)]';

export function ScenarioPicker({
  texts,
  value,
  onChange,
}: {
  texts: ServicePlanTexts;
  value: ScenarioKey;
  onChange: (key: ScenarioKey) => void;
}) {
  return (
    <div className="mt-6">
      <p id="scenario-label" className={LABEL}>Варіант</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="scenario-label">
        {texts.scenarios.map((s) => (
          <label
            key={s.key}
            className={`${CHIP} ${s.key === value ? 'border-link bg-[var(--brand-primary-soft)] text-link font-semibold' : 'border-[var(--border)] bg-white text-ink'}`}
          >
            <input type="radio" name="service-scenario" className="sr-only" checked={s.key === value} onChange={() => onChange(s.key)} />
            {s.name}
          </label>
        ))}
      </div>
    </div>
  );
}

export function PlanBudget({ plan, texts, scenario }: { plan: OfferPlan; texts: ServicePlanTexts; scenario: ScenarioKey }) {
  const has = (group: PlanRow['group']) => plan.rows.some((r) => r.group === group && r.scenarios.includes(scenario));
  return (
    <>
      <PlanGroup title={texts.known} rows={plan.rows.filter((r) => r.group === 'known')} scenario={scenario} hidden={!has('known')} />
      {texts.scenarios.map(({ key }) => {
        const sum = plan.sums[key];
        return (
          sum && (
            <p
              key={key}
              hidden={key !== scenario}
              className="mt-2 rounded-[var(--radius-md)] bg-[var(--bg-muted)] px-3 py-2.5 text-[15px] text-ink leading-snug"
            >
              {sum.full ? 'Разом' : 'Разом відомо'} <strong className="font-bold">{sum.value}</strong>
            </p>
          )
        );
      })}
      <PlanGroup
        title={texts.reserve}
        rows={plan.rows.filter((r) => r.group === 'reserve')}
        scenario={scenario}
        hidden={!has('reserve')}
      />
      <p className="mt-3 text-[13px] text-text-secondary leading-snug">{texts.source}</p>
    </>
  );
}

function PlanGroup({ title, rows, scenario, hidden }: { title: string; rows: PlanRow[]; scenario: ScenarioKey; hidden: boolean }) {
  return (
    <div hidden={hidden} className="mt-4">
      <h4 className={LABEL}>{title}</h4>
      <dl className="mt-1 text-[15px]">
        {rows.map((r) => (
          <div
            key={`${r.scenarios.join()}-${r.name}-${r.note}`}
            hidden={!r.scenarios.includes(scenario)}
            className="border-t border-section-border py-2 leading-snug [&:not([hidden])]:grid grid-cols-[1fr_auto] gap-3"
          >
            <dt className="text-ink">
              {r.name}
              {r.note && <span className="block text-[13px] text-text-secondary">{r.note}</span>}
            </dt>
            <dd className={`max-w-[150px] text-right ${r.strong ? 'font-semibold text-ink' : 'text-text-secondary'}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** «З чого складеться сума»: пояснення груп і витрати поза клінікою, без цін. */
export function PlanParts({ title: heading, parts }: { title: string; parts: ServicePlanTexts['parts'] }) {
  return (
    <>
      <h3 className="mt-[var(--space-block)] text-[19px] font-bold text-ink leading-snug">{heading}</h3>
      <div className="mt-4 grid gap-x-[var(--space-grid)] gap-y-5 md:grid-cols-3">
        {parts.map(({ title, paragraphs }) => (
          <div key={title}>
            <h4 className="text-[17px] font-bold text-ink leading-snug">{title}</h4>
            {paragraphs.map((p) => <p key={p} className="mt-2 text-[15px] text-text-secondary leading-relaxed">{p}</p>)}
          </div>
        ))}
      </div>
    </>
  );
}
