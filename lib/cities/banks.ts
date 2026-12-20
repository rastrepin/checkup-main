// Береги Дніпра для фільтра «Берег» (Київ, Ігор 12.12 і 20.12). Чисті функції: їх викликають і сервер, і клієнтські фільтри.
// 'both' – клініка з філіями на обох берегах (Файна): проходить фільтр будь-якого берега.

export type Bank = 'left' | 'right';
export type ClinicBank = Bank | 'both';

/** Клініка проходить вибраний берег ('' – усі). */
export function bankMatches(clinicBank: ClinicBank | null | undefined, selected: '' | Bank): boolean {
  if (!selected) return true;
  return clinicBank === selected || clinicBank === 'both';
}

/** Фільтр потрібен, лише коли серед клінік є обидва береги. */
export function hasBothBanks(banks: (ClinicBank | null | undefined)[]): boolean {
  const s = new Set<Bank>();
  for (const b of banks) {
    if (b === 'both') return true;
    if (b) s.add(b);
  }
  return s.size > 1;
}
