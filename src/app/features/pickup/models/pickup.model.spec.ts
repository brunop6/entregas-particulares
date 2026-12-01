import { CustomerGroup } from '../../../core/deliveries';
import { filterAndSortGroups } from './pickup.model';

const g = (customerKey: string, oldestArrivalDate: string): CustomerGroup => ({
  customerKey,
  customerName: customerKey,
  quantity: 1,
  items: [],
  oldestArrivalDate,
});

describe('filterAndSortGroups', () => {
  const groups = [g('MARIA', '2026-11-20'), g('ANA', '2026-11-25'), g('JOSE', '2026-11-20'), g('MARIANA', '2026-11-01')];

  it('RF-PCK-3: without a query, oldest first and ties by key', () => {
    expect(filterAndSortGroups(groups, '').map((x) => x.customerKey)).toEqual(['MARIANA', 'JOSE', 'MARIA', 'ANA']);
  });

  it('RF-PCK-2/3: with a query, keeps keys containing it, alphabetical', () => {
    expect(filterAndSortGroups(groups, 'MARI').map((x) => x.customerKey)).toEqual(['MARIA', 'MARIANA']);
    expect(filterAndSortGroups(groups, 'IA').map((x) => x.customerKey)).toEqual(['MARIA', 'MARIANA']);
    expect(filterAndSortGroups(groups, 'ZZ')).toEqual([]);
  });

  it('does not mutate the input', () => {
    filterAndSortGroups(groups, '');
    expect(groups[0].customerKey).toBe('MARIA');
  });
});
