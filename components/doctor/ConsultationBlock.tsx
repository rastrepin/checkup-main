// ConsultationBlock (components-map §19; специфікація 2026-12-doctor-consultant §4) – варіант для лікаря-консультанта:
// два підрозділи з H3, обидва розгорнуті, без вкладок, без вбудованого FAQ і без «що взяти» (це окремий блок).
// Онлайн – першим: нумеровані кроки (заголовок 17 px 600 + рядок пояснення); маркер – роль 5, номер – --text-primary.
// Очно – 2–4 речення текстом. Немає даних підрозділу – підрозділу немає.

export interface ConsultationStep {
  title: string;
  text: string;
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
          <h3 className="text-[19px] font-bold text-ink leading-snug">{onlineTitle}</h3>
          <ol className="mt-5 space-y-5">
            {online.map((s, i) => (
              <li key={s.title} className="flex gap-4 items-start">
                <span
                  aria-hidden="true"
                  className="shrink-0 w-9 h-9 rounded-full border-2 border-[var(--brand-secondary)] text-text-primary font-bold flex items-center justify-center"
                  style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
                >
                  {i + 1}
                </span>
                <div className="pt-1">
                  <p className="text-[17px] font-semibold text-ink leading-snug">
                    <span className="sr-only">{i + 1}. </span>
                    {s.title}
                  </p>
                  <p className="mt-1 text-text-secondary leading-relaxed">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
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
