import { Query, Unsubscribe, onSnapshot } from 'firebase/firestore';
import { DeliveryChange, DeliveryStore, EMPTY_STORE, ListenerId, applyChanges } from './delivery-store';
import { toDelivery } from './delivery.interface';

export interface DeliveryWatchHandlers {
  /** Called after every snapshot of any listener with the merged store. */
  onChange(store: DeliveryStore): void;
  /** Called on every non-cache snapshot once all listeners have delivered a non-cache snapshot. */
  onSynced(): void;
  /** Called when any listener fails. */
  onError(error: unknown): void;
}

/** Opens one realtime listener per query and merges them into a single store (RF-SYNC-3, RF-SYNC-6). */
export function watchDeliveries(
  queries: Readonly<Record<ListenerId, Query>>,
  handlers: DeliveryWatchHandlers,
): Unsubscribe {
  const ids = Object.keys(queries);
  const synced = new Set<ListenerId>();
  let store: DeliveryStore = EMPTY_STORE;

  const unsubscribers = ids.map((id) =>
    onSnapshot(
      queries[id],
      { includeMetadataChanges: false },
      (snapshot) => {
        const changes: DeliveryChange[] = snapshot.docChanges().map((change) => ({
          type: change.type,
          delivery: toDelivery(change.doc.id, change.doc.data()),
        }));
        store = applyChanges(store, id, changes);
        if (!snapshot.metadata.fromCache) {
          synced.add(id);
          if (synced.size === ids.length) handlers.onSynced();
        }
        handlers.onChange(store);
      },
      (error) => handlers.onError(error),
    ),
  );

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}
