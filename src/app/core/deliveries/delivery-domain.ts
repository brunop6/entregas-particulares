import { CustomerGroup, Delivery, NewDelivery } from './delivery.interface';

const pad = (n: number): string => String(n).padStart(2, '0');

/** RN-UTIL-1: local date as `YYYY-MM-DD` (never `toISOString`, which is UTC). */
export function toLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** RN-UTIL-1 */
export function today(now: Date = new Date()): string {
  return toLocalDate(now);
}

/** `YYYY-MM` of a `YYYY-MM-DD` date. */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** RN-UTIL-2 */
export function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toUpperCase();
}

/** RN-UTIL-3 */
export function toCustomerKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/** RN-UTIL-7: may be negative for future dates (kept as in the artifact). */
export function daysSince(date: string, now: Date = new Date()): number {
  return Math.round((new Date(today(now)).getTime() - new Date(date).getTime()) / 864e5);
}

/** RF-SYNC-2 / RN-C5: 1st day of the third calendar month before the current one. */
export function computeWindowStart(now: Date = new Date()): string {
  const monthIndex = now.getFullYear() * 12 + now.getMonth() - 3;
  return `${Math.floor(monthIndex / 12)}-${pad((monthIndex % 12) + 1)}-01`;
}

/** RF-PCK-1: groups in-stock deliveries by customer key, keeping the first name seen. */
export function groupByCustomer(inStock: readonly Delivery[]): CustomerGroup[] {
  const groups = new Map<string, CustomerGroup>();
  for (const delivery of inStock) {
    let group = groups.get(delivery.customerKey);
    if (!group) {
      group = {
        customerKey: delivery.customerKey,
        customerName: delivery.customerName,
        quantity: 0,
        items: [],
        oldestArrivalDate: delivery.arrivalDate,
      };
      groups.set(delivery.customerKey, group);
    }
    group.quantity += delivery.quantity;
    group.items.push(delivery);
    if (delivery.arrivalDate < group.oldestArrivalDate) group.oldestArrivalDate = delivery.arrivalDate;
  }
  return [...groups.values()];
}

/** RF-ARR-5: document for a new arrival, or `null` when the name is empty after normalization. */
export function buildNewDelivery(
  rawName: string,
  quantity: number,
  arrivalDate: string,
  now: Date = new Date(),
): NewDelivery | null {
  const customerName = normalizeName(rawName);
  if (!customerName) return null;
  return {
    customerName,
    customerKey: toCustomerKey(customerName),
    quantity,
    arrivalDate: arrivalDate || today(now),
    status: 'in_stock',
    pickupDate: null,
    amountPaid: null,
    paymentMethod: null,
    createdDate: today(now),
    createdAt: now.getTime(),
  };
}
