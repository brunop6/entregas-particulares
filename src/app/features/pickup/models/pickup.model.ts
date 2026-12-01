import { CustomerGroup } from '../../../core/deliveries';

/**
 * RF-PCK-2/3: keeps groups whose key contains `query` (already a customer key).
 * With a query: alphabetical by key. Without: oldest arrival first, ties by key.
 */
export function filterAndSortGroups(groups: readonly CustomerGroup[], query: string): CustomerGroup[] {
  return groups
    .filter((g) => !query || g.customerKey.includes(query))
    .sort((a, b) =>
      query
        ? a.customerKey.localeCompare(b.customerKey)
        : a.oldestArrivalDate.localeCompare(b.oldestArrivalDate) || a.customerKey.localeCompare(b.customerKey),
    );
}
