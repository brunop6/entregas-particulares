import {
  buildNewDelivery,
  computeWindowStart,
  daysSince,
  groupByCustomer,
  normalizeName,
  toCustomerKey,
  today,
} from './delivery-domain';
import { Delivery } from './delivery.interface';

const delivery = (over: Partial<Delivery>): Delivery => ({
  id: 'x',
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

describe('delivery-domain', () => {
  it('RN-UTIL-1: today() uses the local date, not UTC', () => {
    expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(today(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });

  it('RN-UTIL-2: normalizeName collapses spaces, trims and uppercases', () => {
    expect(normalizeName('  maria   da  silva ')).toBe('MARIA DA SILVA');
    expect(normalizeName('   ')).toBe('');
  });

  it('RN-UTIL-3: toCustomerKey also removes accents', () => {
    expect(toCustomerKey(' José  Conceição ')).toBe('JOSE CONCEICAO');
    expect(toCustomerKey('joão')).toBe(toCustomerKey('JOAO'));
  });

  it('RN-UTIL-7: daysSince counts whole days and goes negative for future dates', () => {
    const now = new Date(2026, 10, 30, 15, 0);
    expect(daysSince('2026-11-30', now)).toBe(0);
    expect(daysSince('2026-11-29', now)).toBe(1);
    expect(daysSince('2026-11-23', now)).toBe(7);
    expect(daysSince('2026-12-02', now)).toBe(-2);
  });

  it('RF-SYNC-2 / RN-C5: window starts on the 1st of the third month before, regardless of the day', () => {
    expect(computeWindowStart(new Date(2026, 4, 31))).toBe('2026-02-01');
    expect(computeWindowStart(new Date(2026, 0, 15))).toBe('2025-10-01');
    expect(computeWindowStart(new Date(2026, 2, 1))).toBe('2025-12-01');
    expect(computeWindowStart(new Date(2026, 11, 31))).toBe('2026-09-01');
  });

  it('RF-PCK-1: groups by key, sums quantities, keeps the first name and the oldest arrival', () => {
    const groups = groupByCustomer([
      delivery({ id: 'a', customerName: 'JOSÉ', customerKey: 'JOSE', quantity: 2, arrivalDate: '2026-11-12' }),
      delivery({ id: 'b', customerName: 'ANA', customerKey: 'ANA', quantity: 1, arrivalDate: '2026-11-11' }),
      delivery({ id: 'c', customerName: 'JOSE', customerKey: 'JOSE', quantity: 3, arrivalDate: '2026-11-02' }),
    ]);
    expect(groups.map((g) => g.customerKey)).toEqual(['JOSE', 'ANA']);
    expect(groups[0]).toMatchObject({ customerName: 'JOSÉ', quantity: 5, oldestArrivalDate: '2026-11-02' });
    expect(groups[0].items.map((i) => i.id)).toEqual(['a', 'c']);
  });

  it('RF-ARR-5: buildNewDelivery normalizes and fills every field', () => {
    const now = new Date(2026, 10, 30, 10, 0);
    expect(buildNewDelivery('  joão  silva ', 3, '2026-11-28', now)).toEqual({
      customerName: 'JOÃO SILVA',
      customerKey: 'JOAO SILVA',
      quantity: 3,
      arrivalDate: '2026-11-28',
      status: 'in_stock',
      pickupDate: null,
      amountPaid: null,
      paymentMethod: null,
      createdDate: '2026-11-30',
      createdAt: now.getTime(),
    });
  });

  it('RF-ARR-5: empty date falls back to today; empty name returns null', () => {
    const now = new Date(2026, 10, 30);
    expect(buildNewDelivery('ana', 1, '', now)?.arrivalDate).toBe('2026-11-30');
    expect(buildNewDelivery('   ', 1, '2026-11-30', now)).toBeNull();
  });
});
