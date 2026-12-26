'use client';

// Стан «Мого плану» сторінки без міста (my-plan v0.10 §13): спільний для блоку плану і посилань на міста в іншому розділі.
// Живе лише в пам'яті сторінки і в хеші посилання (lib/plan/state.ts): ні cookie, ні сховища, ні аналітики.

import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type { AgeSegment, PlanGender } from '@/lib/plan/age-groups';
import { decodePlanState, EMPTY_STATE, encodePlanState, PLAN_HASH, type PlanUserState } from '@/lib/plan/state';

interface PlanStateValue {
  state: PlanUserState;
  setState: Dispatch<SetStateAction<PlanUserState>>;
  /** «#plan=…» поточного плану. */
  hash: string;
  /** План змінено: прибрано, додано або обрано фактор ризику. */
  changed: boolean;
}

const PlanStateContext = createContext<PlanStateValue | null>(null);

export function usePlanState(): PlanStateValue {
  const value = useContext(PlanStateContext);
  if (!value) throw new Error('usePlanState поза PlanStateProvider');
  return value;
}

export default function PlanStateProvider({
  gender,
  seg,
  droppable,
  known,
  factors,
  children,
}: {
  gender: PlanGender;
  seg: AgeSegment;
  /** Рядки плану, які можна прибрати; дослідження і фактори, які знає сторінка. Решту з чужого посилання відкидаємо. */
  droppable: string[];
  known: string[];
  factors: string[];
  children: ReactNode;
}) {
  const [state, setState] = useState<PlanUserState>(EMPTY_STATE);

  useEffect(() => {
    const restore = () => {
      const s = decodePlanState(window.location.hash, gender, seg);
      if (!s) return;
      setState({
        clinic: null,
        dropped: s.dropped.filter((k) => droppable.includes(k)),
        added: Object.fromEntries(Object.entries(s.added).filter(([k]) => known.includes(k))),
        factors: s.factors.filter((f) => factors.includes(f)),
      });
    };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [gender, seg, droppable, known, factors]);

  const value = useMemo(
    () => ({
      state,
      setState,
      hash: `#${PLAN_HASH}=${encodePlanState(gender, seg, state)}`,
      changed: state.dropped.length > 0 || state.factors.length > 0 || Object.keys(state.added).length > 0,
    }),
    [gender, seg, state],
  );

  return <PlanStateContext.Provider value={value}>{children}</PlanStateContext.Provider>;
}
