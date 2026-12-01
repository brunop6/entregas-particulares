import { EMPTY_STORE, applyChanges, storeValues } from './delivery-store';
import { Delivery } from './delivery.interface';

const d = (id: string, over: Partial<Delivery> = {}): Delivery => ({
  id,
  customerName: 'ANA',
  customerKey: 'ANA',
  quantity: 1,
  arrivalDate: '2026-11-10',
  status: 'in_stock',
  pickupDate: null,
  amountPaid: null,
  paymentMethod: null,
  createdDate: '2026-11-10',
  createdAt: 1,
  ...over,
});

describe('delivery-store', () => {
  it('RF-SYNC-6: a delivery stays while any listener still contains it', () => {
    let store = applyChanges(EMPTY_STORE, 'arrival', [{ type: 'added', delivery: d('1') }]);
    store = applyChanges(store, 'inStock', [{ type: 'added', delivery: d('1') }]);
    store = applyChanges(store, 'inStock', [{ type: 'removed', delivery: d('1') }]);
    expect(storeValues(store).map((x) => x.id)).toEqual(['1']);
    store = applyChanges(store, 'arrival', [{ type: 'removed', delivery: d('1') }]);
    expect(storeValues(store)).toEqual([]);
  });

  it('RN-C1: an old delivery picked up in the window is kept by the pickup listener', () => {
    const old = d('old', { arrivalDate: '2025-01-10' });
    let store = applyChanges(EMPTY_STORE, 'inStock', [{ type: 'added', delivery: old }]);
    const pickedUp = { ...old, status: 'picked_up' as const, pickupDate: '2026-11-30', amountPaid: 2 };
    store = applyChanges(store, 'pickup', [{ type: 'added', delivery: pickedUp }]);
    store = applyChanges(store, 'inStock', [{ type: 'removed', delivery: old }]);
    expect(storeValues(store)).toEqual([pickedUp]);
  });

  it('keeps the latest data and the insertion order of existing ids', () => {
    let store = applyChanges(EMPTY_STORE, 'arrival', [
      { type: 'added', delivery: d('1') },
      { type: 'added', delivery: d('2') },
    ]);
    store = applyChanges(store, 'arrival', [{ type: 'modified', delivery: d('1', { quantity: 9 }) }]);
    expect(storeValues(store).map((x) => [x.id, x.quantity])).toEqual([
      ['1', 9],
      ['2', 1],
    ]);
  });

  it('ignores removals of unknown ids and does not mutate the previous store', () => {
    const first = applyChanges(EMPTY_STORE, 'arrival', [{ type: 'added', delivery: d('1') }]);
    const second = applyChanges(first, 'arrival', [{ type: 'removed', delivery: d('zzz') }]);
    expect(storeValues(second).length).toBe(1);
    applyChanges(first, 'arrival', [{ type: 'removed', delivery: d('1') }]);
    expect(storeValues(first).length).toBe(1);
  });
});
