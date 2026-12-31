'use client';

import type { ReactNode } from 'react';
import { SCENARIO_EVENT, type ScenarioKey } from '@/lib/services/plan';

/** Посилання на ціни, яке вмикає сценарій (ui-kit §6.17 п.21, 24). Без JS – звичайний якір. */
export default function ScenarioLink({
  scenario,
  href,
  className,
  children,
}: {
  scenario: ScenarioKey;
  href: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent<ScenarioKey>(SCENARIO_EVENT, { detail: scenario }))}
    >
      {children}
    </a>
  );
}
