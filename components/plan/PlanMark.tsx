/** Позначка рядка: у плані – заливка --brand-primary з галочкою; прибрано – порожній квадрат; клініка не виконує – неактивний сірий квадрат. */
export default function PlanMark({ on, disabled = false }: { on: boolean; disabled?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 w-[22px] h-[22px] shrink-0 rounded-[var(--radius-sm)] flex items-center justify-center ${
        on ? 'bg-brand-primary' : disabled ? 'bg-bg-subtle border-2 border-[var(--border)]' : 'bg-white border-2 border-border-strong'
      }`}
    >
      {on && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary-text">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
    </span>
  );
}
