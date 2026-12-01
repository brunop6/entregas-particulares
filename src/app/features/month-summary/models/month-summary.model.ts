import { Delivery, PAYMENT_METHODS, PaymentMethod, monthOf } from '../../../core/deliveries';
import { formatFullDate, monthLabel } from '../../../shared/utils/format';
import { PAYMENT_LABELS, SPREADSHEET_STATUS_LABELS } from '../../../shared/utils/payment-labels';

export interface MonthTotals {
  /** RF-MON-4, by arrival month */
  arrived: number;
  /** RF-MON-4, by arrival month */
  stillStored: number;
  /** RF-MON-4, by pickup month */
  received: number;
  /** RF-MON-4, by pickup month */
  receivedBy: Record<PaymentMethod, number>;
}

/** `YYYY-MM` shifted by `delta` months. */
export function addMonths(month: string, delta: number): string {
  const index = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

/** RF-MON-6: deliveries that arrived in the month, by arrival date then creation. */
export function monthRows(deliveries: readonly Delivery[], month: string): Delivery[] {
  return deliveries
    .filter((d) => monthOf(d.arrivalDate) === month)
    .sort((a, b) => a.arrivalDate.localeCompare(b.arrivalDate) || (a.createdAt || 0) - (b.createdAt || 0));
}

/** RF-MON-4: the two criteria (arrival month × pickup month) are intentional. */
export function monthTotals(deliveries: readonly Delivery[], month: string): MonthTotals {
  const arrivedInMonth = deliveries.filter((d) => monthOf(d.arrivalDate) === month);
  const paidInMonth = deliveries.filter((d) => d.pickupDate && monthOf(d.pickupDate) === month);
  const sum = (list: readonly Delivery[]) => list.reduce((total, d) => total + (d.amountPaid || 0), 0);
  const receivedBy = Object.fromEntries(
    PAYMENT_METHODS.map((method) => [method, sum(paidInMonth.filter((d) => d.paymentMethod === method))]),
  ) as Record<PaymentMethod, number>;
  return {
    arrived: arrivedInMonth.reduce((total, d) => total + d.quantity, 0),
    stillStored: arrivedInMonth.filter((d) => d.status === 'in_stock').reduce((total, d) => total + d.quantity, 0),
    received: sum(paidInMonth),
    receivedBy,
  };
}

/** Artifact rule: current month + arrival and pickup months of the loaded deliveries. */
function loadedMonths(currentMonth: string, deliveries: readonly Delivery[]): Set<string> {
  const months = new Set([currentMonth]);
  for (const d of deliveries) {
    months.add(monthOf(d.arrivalDate));
    if (d.pickupDate) months.add(monthOf(d.pickupDate));
  }
  return months;
}

/**
 * RF-MON-1 / RN-C4.2-3: newest first. With the oldest month known, a continuous range from it up to the
 * latest of the current month and the loaded months; otherwise, the artifact rule.
 */
export function availableMonths(
  currentMonth: string,
  deliveries: readonly Delivery[],
  oldestMonth: string | null,
): string[] {
  const months = loadedMonths(currentMonth, deliveries);
  if (oldestMonth) {
    const latest = [...months].sort().at(-1) ?? currentMonth;
    for (let month = oldestMonth; month <= latest; month = addMonths(month, 1)) months.add(month);
  }
  return [...months].sort().reverse();
}

export const SPREADSHEET_SHEET_NAME = 'Entregas';

/** RF-XLS-3 */
export const SPREADSHEET_HEADER = [
  'CLIENTE',
  'DATA DE ENTRADA',
  'QUANTIDADE',
  'VALOR A PAGAR',
  'DATA DE SAÍDA',
  'VALOR PAGO',
  'FORMA DE PAGAMENTO',
  'STATUS',
] as const;

export const SPREADSHEET_COLUMN_WIDTHS = [22, 14, 12, 14, 14, 12, 20, 14] as const;

/** RF-XLS-2 */
export function spreadsheetFileName(month: string): string {
  return `Entregas ${monthLabel(month)}.xlsx`;
}

/** RF-XLS-3 / RN-C3: header + one row per delivery of `monthRows`. */
export function spreadsheetRows(rows: readonly Delivery[], pricePerPackage: number): (string | number)[][] {
  return [
    [...SPREADSHEET_HEADER],
    ...rows.map((d) => [
      d.customerName,
      formatFullDate(d.arrivalDate),
      d.quantity,
      d.status === 'picked_up' ? (d.amountPaid ?? '') : d.quantity * pricePerPackage,
      formatFullDate(d.pickupDate),
      d.amountPaid || '',
      d.paymentMethod ? PAYMENT_LABELS[d.paymentMethod].spreadsheet : '',
      SPREADSHEET_STATUS_LABELS[d.status],
    ]),
  ];
}
