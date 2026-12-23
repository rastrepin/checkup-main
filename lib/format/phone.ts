/** Форматування телефону під час введення: +38 0XX XXX XX XX.
 *  Поле саме додає «+38», тому номер, набраний або підставлений як 380… чи 80…, давав би
 *  +38 380 671 23 45 – 12 цифр, форма приймала його, а додзвонитися неможливо.
 *  Після +38 завжди йде 0, тож зайвий код країни прибираємо. */
export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, '').replace(/^38380/, '380').replace(/^3880/, '380');
  if (d.length === 0) return '';
  if (d.length <= 2) return `+${d}`;
  if (d.length <= 5) return `+${d.slice(0, 2)} ${d.slice(2)}`;
  if (d.length <= 8) return `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
  if (d.length <= 10) return `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)}`;
  return `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
}
