import { Delivery } from './delivery.interface';

export type ListenerId = string;

export interface DeliveryChange {
  type: 'added' | 'modified' | 'removed';
  delivery: Delivery;
}

interface StoreEntry {
  delivery: Delivery;
  members: ReadonlySet<ListenerId>;
}

/** Deliveries seen by several listeners, with the set of listeners that currently contain each one. */
export type DeliveryStore = ReadonlyMap<string, StoreEntry>;

export const EMPTY_STORE: DeliveryStore = new Map();

/**
 * RF-SYNC-6: applies one listener's changes. A delivery leaves the store only when no listener contains it.
 * Returns a new map; insertion order is preserved for existing ids.
 */
export function applyChanges(
  store: DeliveryStore,
  listener: ListenerId,
  changes: readonly DeliveryChange[],
): DeliveryStore {
  const next = new Map(store);
  for (const { type, delivery } of changes) {
    const current = next.get(delivery.id);
    if (type === 'removed') {
      if (!current) continue;
      const members = new Set(current.members);
      members.delete(listener);
      if (members.size === 0) next.delete(delivery.id);
      else next.set(delivery.id, { delivery: current.delivery, members });
    } else {
      const members = new Set(current?.members ?? []);
      members.add(listener);
      next.set(delivery.id, { delivery, members });
    }
  }
  return next;
}

export function storeValues(store: DeliveryStore): Delivery[] {
  return [...store.values()].map((entry) => entry.delivery);
}
