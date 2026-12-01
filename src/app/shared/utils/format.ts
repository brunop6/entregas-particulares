/** Pure formatting helpers shown to the user (pt-BR), identical to the artifact. */

/** RN-UTIL-4: "R$ 12,00" — no thousands separator. */
export function formatBrl(value: number | null | undefined): string {
  return 'R$ ' + Number(value || 0).toFixed(2).replace('.', ',');
}

/** RF-MON-6: amount without currency; empty when null or zero. */
export function formatAmount(value: number | null | undefined): string {
  return value ? value.toFixed(2).replace('.', ',') : '';
}

/** RN-UTIL-5: `YYYY-MM-DD` → `DD/MM`. */
export function formatDayMonth(date: string | null | undefined): string {
  return date ? `${date.slice(8, 10)}/${date.slice(5, 7)}` : '';
}

/** RN-UTIL-6: `YYYY-MM-DD` → `DD/MM/AAAA`. */
export function formatFullDate(date: string | null | undefined): string {
  return date ? `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}` : '';
}

/** RN-UTIL-8 */
export const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;

/** `YYYY-MM` → "novembro". */
export function monthName(month: string): string {
  return MONTH_NAMES[Number(month.slice(5, 7)) - 1];
}

/** RN-UTIL-8: `YYYY-MM` → "novembro 2026". */
export function monthLabel(month: string): string {
  return `${monthName(month)} ${month.slice(0, 4)}`;
}

/** RN-UTIL-9: "1 pacote", "3 pacotes". */
export function packagesLabel(quantity: number): string {
  return `${quantity} ${quantity > 1 ? 'pacotes' : 'pacote'}`;
}

/** RF-PCK-5: "hoje", "há 1 dia", "há N dias" (N may be negative, as in the artifact). */
export function daysAgoLabel(days: number): string {
  return days === 0 ? 'hoje' : days === 1 ? 'há 1 dia' : `há ${days} dias`;
}
