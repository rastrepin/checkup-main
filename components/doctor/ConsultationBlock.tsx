// ConsultationBlock (components-map §19; специфікація 2026-12-doctor-consultant §4) – варіант для лікаря-консультанта:
// два підрозділи з H3, обидва розгорнуті, без вкладок, без вбудованого FAQ і без «що взяти» (це окремий блок).
// Онлайн – першим: нумеровані кроки (заголовок 17 px 600 + рядок пояснення); маркер – роль 5, номер – --text-primary.
// Кроки можуть мати етап (stage: «До консультації», «Під час консультації», «Після консультації»): сусідні кроки
// одного етапу групуються під підписом етапу, нумерація наскрізна. Крок без власного заголовка – номер і текст.
// Очно – 2–4 речення текстом. Немає даних підрозділу – підрозділу немає.
// onlineTitle='' – один спільний перелік етапів без H3 (текст v2.4: очно й онлайн разом).

export interface ConsultationStep {
  /** Етап; кроки без етапу – кожен сам по собі. */
  stage?: string;
  title?: string;
  text: string;
}

type Group = { stage?: string; steps: { step: ConsultationStep; n: number }[] };

function groupSteps(steps: ConsultationStep[]): Group[] {
  const out: Group[] = [];
  steps.forEach((step, i) => {
    const last = out[out.length - 1];
    if (step.stage && last?.stage === step.stage) last.steps.push({ step, n: i + 1 });
    else out.push({ stage: step.stage, steps: [{ step, n: i + 1 }] });
  });
  return out;
}

function Num({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="shrink-0 w-9 h-9 rounded-full border-2 border-[var(--brand-secondary)] text-text-primary font-bold flex items-center justify-center"
      style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
    >
      {n}
    </span>
  );
}

export default function ConsultationBlock({
  online,
  offline,
  onlineTitle = 'Онлайн',
  offlineTitle = 'Очно',
}: {
  online?: ConsultationStep[];
  offline?: string[];
  onlineTitle?: string;
  offlineTitle?: string;
}) {
  return (
    <div className="mt-[var(--space-heading)] space-y-[var(--space-block)]">
      {online && online.length > 0 && (
        <div>
          {onlineTitle && <h3 className="text-[19px] font-bold text-ink leading-snug">{onlineTitle}</h3>}
          <div className={`${onlineTitle ? 'mt-5' : ''} space-y-6`}>
            {groupSteps(online).map((g) => (
              <div key={`${g.stage ?? ''}-${g.steps[0].n}`}>
                {g.stage && <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-text-secondary mb-3">{g.stage}</p>}
                <ol start={g.steps[0].n} className="space-y-5">
                  {g.steps.map(({ step, n }) => (
                    <li key={n} className="flex gap-4 items-start">
                      <Num n={n} />
                      <div className="pt-1">
                        {step.title && (
                          <p className="text-[17px] font-semibold text-ink leading-snug">
                            <span className="sr-only">{n}. </span>
                            {step.title}
                          </p>
                        )}
                        <p className={`${step.title ? 'mt-1' : ''} text-text-secondary leading-relaxed`}>
                          {!step.title && <span className="sr-only">{n}. </span>}
                          {step.text}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}
      {offline && offline.length > 0 && (
        <div>
          <h3 className="text-[19px] font-bold text-ink leading-snug">{offlineTitle}</h3>
          {offline.map((p) => (
            <p key={p} className="mt-3 text-text-secondary leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
