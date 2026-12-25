'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import Button, { ButtonLink } from '@/components/frame/Button';

// Квіз у розділі способів (ui-kit §6.17 п.17). Не радить спосіб: результат – що важливо людині і що спитати.
// Тексти – розділ «## quiz:» у hub.md. Відповіді лишаються в пам'яті сторінки: не зберігаємо, у заявку не передаємо.

/** Рядок .md «варіант | що важливо | що спитати»; дві останні частини можуть бути порожні. */
export interface QuizOption { label: string; matters: string; ask: string }
export interface QuizQuestion { title: string; options: QuizOption[] }

interface Props {
  title: string;
  intro: string[];
  questions: QuizQuestion[];
  note: string[];
  offersHref: string;
}

const LINK = 'inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline';

export default function ServiceQuiz({ title, intro, questions, note, offersHref }: Props) {
  // null – старт; answers.length – номер поточного питання; усі відповіді є – результат.
  const [answers, setAnswers] = useState<QuizOption[] | null>(null);
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = answers?.length ?? 0;
  const done = answers !== null && step === questions.length;

  useEffect(() => setReady(true), []);
  // Після кожного кроку фокус іде на заголовок кроку: його читає екранний диктор.
  useEffect(() => {
    if (answers) heading.current?.focus({ preventScroll: true });
  }, [answers]);

  if (!ready) return null;

  const start = () => {
    track('service_quiz_start', { page: window.location.pathname });
    setAnswers([]);
  };
  const choose = (option: QuizOption) => {
    if (step + 1 === questions.length) track('service_quiz_done', { page: window.location.pathname });
    setAnswers([...(answers ?? []), option]);
  };
  const unique = (key: 'matters' | 'ask') => [...new Set((answers ?? []).map((a) => a[key]).filter(Boolean))];
  const H = 'text-[19px] font-bold text-ink leading-snug outline-none';

  return (
    <div className="mt-[var(--space-block)] max-w-[720px] bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      {!answers && (
        <>
          <h3 className={H}>{title}</h3>
          {intro.map((p) => <p key={p} className="mt-3 text-text-secondary leading-relaxed">{p}</p>)}
          <Button variant="secondary" size="md" className="mt-5" onClick={start}>Пройти: {questions.length} {questions.length < 5 ? 'питання' : 'питань'}</Button>
        </>
      )}

      {answers && !done && (
        <>
          <p className="text-[14px] text-text-secondary">{step + 1} з {questions.length}</p>
          <h3 ref={heading} tabIndex={-1} className={`mt-1 ${H}`}>{questions[step].title}</h3>
          <div className="mt-4 space-y-2.5">
            {questions[step].options.map((o) => (
              <button
                key={o.label}
                type="button"
                onClick={() => choose(o)}
                className="block w-full min-h-12 px-4 py-2.5 text-left text-[16px] text-ink bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
              >
                {o.label}
              </button>
            ))}
          </div>
          <button type="button" className={`mt-3 ${LINK}`} onClick={() => setAnswers(step ? answers.slice(0, -1) : null)}>Назад</button>
        </>
      )}

      {done && (
        <>
          <h3 ref={heading} tabIndex={-1} className={H}>Що для вас важливо</h3>
          <QuizList items={unique('matters')} />
          {unique('ask').length > 0 && <h4 className="mt-6 text-[17px] font-bold text-ink leading-snug">Що спитати в клініці</h4>}
          <QuizList items={unique('ask')} />
          {note.map((p) => <p key={p} className="mt-4 text-text-secondary leading-relaxed">{p}</p>)}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <ButtonLink href={offersHref} variant="structural" size="md">Обрати місто</ButtonLink>
            <button type="button" className={LINK} onClick={() => setAnswers([])}>Пройти ще раз</button>
          </div>
        </>
      )}
    </div>
  );
}

function QuizList({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-3 list-disc pl-5 space-y-1.5 text-text-secondary leading-relaxed">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}
