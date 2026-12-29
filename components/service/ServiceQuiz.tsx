'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import Button, { ButtonLink } from '@/components/frame/Button';
import ScenarioLink from '@/components/service/ScenarioLink';
import { buttonClass } from '@/components/frame/Button';
import { lowerFirst, type Scenario } from '@/lib/services/plan';
import type { QuizOption, ServiceQuizContent } from '@/lib/services/quiz';

// Квіз у розділі способів (ui-kit §6.17 п.17). Не радить спосіб: результат – що важливо людині і що спитати.
// Тексти – розділ «## quiz:» у hub.md (формат – lib/services/quiz.ts).
// Відповіді – дані про здоров'я: лишаються в пам'яті сторінки, не зберігаємо, у заявку й аналітику не передаємо.

const LINK = 'inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline';
const OPTION =
  'flex w-full min-h-12 items-center gap-3 px-4 py-2.5 text-left text-[16px] text-ink border-[1.5px] rounded-[var(--radius-lg)] hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]';
const H = 'text-[19px] font-bold text-ink leading-snug outline-none';

export default function ServiceQuiz({
  quiz,
  offersHref,
  scenarios,
}: {
  quiz: ServiceQuizContent;
  offersHref: string;
  /** Хаб-план: результат веде до бюджету обох способів. Кнопки однакові, порядок сталий – квіз не радить (п.24). */
  scenarios?: Scenario[];
}) {
  const { title, intro, questions, result, doctorTitle, ownTitle } = quiz;
  // null – старт; answers.length – номер поточного питання; відповіді на всі питання є – результат.
  const [answers, setAnswers] = useState<QuizOption[][] | null>(null);
  const [picked, setPicked] = useState<QuizOption[]>([]);
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = answers?.length ?? 0;
  const question = answers && questions[step];

  useEffect(() => setReady(true), []);
  // Після кожного кроку фокус іде на заголовок кроку: його читає екранний диктор.
  useEffect(() => {
    if (!answers) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'nearest' });
  }, [answers]);

  if (!ready) return null;

  const go = (next: QuizOption[][] | null, selected: QuizOption[] = []) => {
    setAnswers(next);
    setPicked(selected);
  };
  const start = () => {
    track('service_quiz_start', { page: window.location.pathname });
    go([]);
  };
  const submit = (options: QuizOption[]) => {
    if (step + 1 === questions.length) track('service_quiz_done', { page: window.location.pathname });
    go([...(answers ?? []), options]);
  };
  const toggle = (o: QuizOption) =>
    setPicked((p) => {
      if (p.includes(o)) return p.filter((x) => x !== o);
      return o.kind === 'none' ? [o] : [...p.filter((x) => x.kind !== 'none'), o];
    });

  const all = (answers ?? []).flat();
  const rows = (kind: QuizOption['kind']) =>
    all.filter((o, i) => o.kind === kind && o.matters && all.findIndex((x) => x.name === o.name) === i);

  return (
    <div className="mt-[var(--space-block)] max-w-[720px] bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      {!answers && (
        <>
          <h3 className={H}>{title}</h3>
          <Paragraphs items={intro} />
          <Button variant="secondary" size="md" className="mt-5" onClick={start}>
            Пройти: {questions.length} {questions.length < 5 ? 'питання' : 'питань'}
          </Button>
        </>
      )}

      {question && (
        <>
          <p className="text-[14px] text-text-secondary">{step + 1} з {questions.length}</p>
          <h3 ref={heading} tabIndex={-1} className={`mt-1 scroll-mt-32 ${H}`}>{question.title}</h3>
          {question.hint && <p className="mt-1 text-[15px] text-text-secondary">{question.hint}</p>}
          <div className="mt-4 space-y-2.5" role="group" aria-label={question.title}>
            {question.options.map((o) => {
              const on = picked.includes(o);
              return (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={question.multi ? on : undefined}
                  onClick={() => (question.multi ? toggle(o) : submit([o]))}
                  className={`${OPTION} ${on ? 'border-link bg-[var(--brand-primary-soft)]' : 'border-[var(--border)] bg-white'}`}
                >
                  {question.multi && (
                    <span aria-hidden="true" className={`shrink-0 flex h-5 w-5 items-center justify-center rounded border-[1.5px] text-[13px] font-bold ${on ? 'border-link bg-link text-white' : 'border-[var(--border)] bg-white'}`}>
                      {on && '✓'}
                    </span>
                  )}
                  <span className="first-letter:uppercase inline-block">{o.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            {question.multi && (
              <Button variant="structural" size="md" disabled={picked.length === 0} className="disabled:opacity-50" onClick={() => submit(picked)}>
                Далі
              </Button>
            )}
            <button type="button" className={LINK} onClick={() => (step ? go(answers.slice(0, -1), questions[step - 1].multi ? answers[step - 1] : []) : go(null))}>
              Назад
            </button>
          </div>
        </>
      )}

      {answers && !question && (
        <>
          <h3 ref={heading} tabIndex={-1} className={`scroll-mt-32 ${H}`}>{result.title}</h3>
          <Paragraphs items={intro} />
          <ResultBlock title={doctorTitle} rows={rows('doctor')} />
          <Paragraphs items={all.filter((o) => o.kind === 'none').map((o) => o.matters)} />
          <ResultBlock title={ownTitle} rows={rows('own')} />
          <Paragraphs items={result.paragraphs} />
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            {scenarios ? (
              <div className="flex w-full flex-col gap-3 sm:flex-row">
                {scenarios.map((s) => (
                  <ScenarioLink key={s.key} scenario={s.key} href={offersHref} className={buttonClass({ variant: 'secondary', size: 'md' })}>
                    Бюджет: {lowerFirst(s.name)}
                  </ScenarioLink>
                ))}
              </div>
            ) : (
              <ButtonLink href={offersHref} variant="structural" size="md">Обрати місто</ButtonLink>
            )}
            <button type="button" className={LINK} onClick={() => go([])}>Пройти ще раз</button>
          </div>
        </>
      )}
    </div>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return items.map((p) => <p key={p} className="mt-3 text-text-secondary leading-relaxed">{p}</p>);
}

function ResultBlock({ title, rows }: { title: string; rows: QuizOption[] }) {
  if (rows.length === 0) return null;
  return (
    <>
      <h4 className="mt-6 text-[17px] font-bold text-ink leading-snug">{title}</h4>
      <ul className="mt-2">
        {rows.map((o) => (
          <li key={o.name} className="border-t border-section-border py-3 text-text-secondary leading-relaxed first:border-t-0">
            <p className="font-semibold text-ink">{o.name}</p>
            <p>{o.matters}.</p>
            {o.ask && <p><span className="font-semibold">Спитайте:</span> {o.ask}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
