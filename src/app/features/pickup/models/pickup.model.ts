import { CustomerGroup } from '../../../core/deliveries';

export type PickupSortBy = 'name' | 'date' | 'quantity';
export type PickupSortDirection = 'asc' | 'desc';

export interface PickupSort {
  by: PickupSortBy;
  direction: PickupSortDirection;
}

/** RF-PCK-12: default order. */
export const DEFAULT_PICKUP_SORT: PickupSort = { by: 'name', direction: 'asc' };

/** RF-PCK-11: cycle of the type button. */
const SORT_CYCLE: readonly PickupSortBy[] = ['name', 'date', 'quantity'];

const TYPE_LABELS: Record<PickupSortBy, string> = {
  name: 'Ordem alfabética',
  date: 'Por data',
  quantity: 'Por quantidade',
};

const DIRECTION_LABELS: Record<PickupSortBy, Record<PickupSortDirection, string>> = {
  name: { asc: 'A → Z', desc: 'Z → A' },
  date: { asc: 'Mais antigos', desc: 'Mais recentes' },
  quantity: { asc: 'Menos pacotes', desc: 'Mais pacotes' },
};

/** RF-PCK-11: next type in the cycle, keeping the direction. */
export function nextSortType(sort: PickupSort): PickupSort {
  const next = SORT_CYCLE[(SORT_CYCLE.indexOf(sort.by) + 1) % SORT_CYCLE.length];
  return { by: next, direction: sort.direction };
}

/** RF-PCK-11: flips the direction, keeping the type. */
export function toggleSortDirection(sort: PickupSort): PickupSort {
  return { by: sort.by, direction: sort.direction === 'asc' ? 'desc' : 'asc' };
}

/** RF-PCK-11: text of the type button. */
export function sortTypeLabel(sort: PickupSort): string {
  return TYPE_LABELS[sort.by];
}

/** RF-PCK-11: text of the direction button (depends on the type). */
export function sortDirectionLabel(sort: PickupSort): string {
  return DIRECTION_LABELS[sort.by][sort.direction];
}

function compareByKey(a: CustomerGroup, b: CustomerGroup): number {
  return a.customerKey.localeCompare(b.customerKey);
}

/** RF-PCK-3: primary criterion in ascending order; ties are broken by key ascending in the caller. */
function comparePrimary(by: PickupSortBy, a: CustomerGroup, b: CustomerGroup): number {
  switch (by) {
    case 'name':
      return compareByKey(a, b);
    case 'date':
      return a.oldestArrivalDate.localeCompare(b.oldestArrivalDate);
    case 'quantity':
      return a.quantity - b.quantity;
  }
}

/**
 * RF-PCK-2/3: keeps groups whose key contains `query` (already a customer key) and sorts them
 * by `sort`. Ties in date/quantity are broken by key ascending, in both directions.
 */
export function filterAndSortGroups(
  groups: readonly CustomerGroup[],
  query: string,
  sort: PickupSort = DEFAULT_PICKUP_SORT,
): CustomerGroup[] {
  const sign = sort.direction === 'asc' ? 1 : -1;
  return groups
    .filter((g) => !query || g.customerKey.includes(query))
    .sort((a, b) => sign * comparePrimary(sort.by, a, b) || compareByKey(a, b));
}
