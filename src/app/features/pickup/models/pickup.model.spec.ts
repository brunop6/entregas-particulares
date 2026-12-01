import { CustomerGroup } from '../../../core/deliveries';
import {
  DEFAULT_PICKUP_SORT,
  PickupSort,
  filterAndSortGroups,
  nextSortType,
  sortDirectionLabel,
  sortTypeLabel,
  toggleSortDirection,
} from './pickup.model';

const g = (customerKey: string, oldestArrivalDate: string, quantity = 1): CustomerGroup => ({
  customerKey,
  customerName: customerKey,
  quantity,
  items: [],
  oldestArrivalDate,
});

const keys = (list: CustomerGroup[]) => list.map((x) => x.customerKey);

describe('filterAndSortGroups', () => {
  const groups = [
    g('MARIA', '2026-11-20', 3),
    g('ANA', '2026-11-25', 1),
    g('JOSE', '2026-11-20', 3),
    g('MARIANA', '2026-11-01', 2),
  ];

  it('RF-PCK-12: the default is alphabetical ascending', () => {
    expect(DEFAULT_PICKUP_SORT).toEqual({ by: 'name', direction: 'asc' });
    expect(keys(filterAndSortGroups(groups, ''))).toEqual(['ANA', 'JOSE', 'MARIA', 'MARIANA']);
  });

  it('RF-PCK-3: alphabetical descending', () => {
    expect(keys(filterAndSortGroups(groups, '', { by: 'name', direction: 'desc' }))).toEqual([
      'MARIANA',
      'MARIA',
      'JOSE',
      'ANA',
    ]);
  });

  it('RF-PCK-3: by date ascending, ties by key ascending', () => {
    expect(keys(filterAndSortGroups(groups, '', { by: 'date', direction: 'asc' }))).toEqual([
      'MARIANA',
      'JOSE',
      'MARIA',
      'ANA',
    ]);
  });

  it('RF-PCK-3: by date descending, ties still by key ascending', () => {
    expect(keys(filterAndSortGroups(groups, '', { by: 'date', direction: 'desc' }))).toEqual([
      'ANA',
      'JOSE',
      'MARIA',
      'MARIANA',
    ]);
  });

  it('RF-PCK-3: by quantity ascending, ties by key ascending', () => {
    expect(keys(filterAndSortGroups(groups, '', { by: 'quantity', direction: 'asc' }))).toEqual([
      'ANA',
      'MARIANA',
      'JOSE',
      'MARIA',
    ]);
  });

  it('RF-PCK-3: by quantity descending, ties still by key ascending', () => {
    expect(keys(filterAndSortGroups(groups, '', { by: 'quantity', direction: 'desc' }))).toEqual([
      'JOSE',
      'MARIA',
      'MARIANA',
      'ANA',
    ]);
  });

  it('RF-PCK-2/3: the query keeps keys containing it and the chosen order applies', () => {
    expect(keys(filterAndSortGroups(groups, 'MARI'))).toEqual(['MARIA', 'MARIANA']);
    expect(keys(filterAndSortGroups(groups, 'IA'))).toEqual(['MARIA', 'MARIANA']);
    expect(keys(filterAndSortGroups(groups, 'MARI', { by: 'quantity', direction: 'asc' }))).toEqual([
      'MARIANA',
      'MARIA',
    ]);
    expect(filterAndSortGroups(groups, 'ZZ')).toEqual([]);
  });

  it('does not mutate the input', () => {
    filterAndSortGroups(groups, '', { by: 'date', direction: 'desc' });
    expect(groups[0].customerKey).toBe('MARIA');
  });
});

describe('sort selector helpers', () => {
  it('RF-PCK-11: the type cycles name → date → quantity → name, keeping the direction', () => {
    let sort: PickupSort = { by: 'name', direction: 'desc' };
    sort = nextSortType(sort);
    expect(sort).toEqual({ by: 'date', direction: 'desc' });
    sort = nextSortType(sort);
    expect(sort).toEqual({ by: 'quantity', direction: 'desc' });
    sort = nextSortType(sort);
    expect(sort).toEqual({ by: 'name', direction: 'desc' });
  });

  it('RF-PCK-11: the direction toggles, keeping the type', () => {
    expect(toggleSortDirection({ by: 'date', direction: 'asc' })).toEqual({ by: 'date', direction: 'desc' });
    expect(toggleSortDirection({ by: 'date', direction: 'desc' })).toEqual({ by: 'date', direction: 'asc' });
  });

  it('RF-PCK-11: button texts', () => {
    expect(sortTypeLabel({ by: 'name', direction: 'asc' })).toBe('Ordem alfabética');
    expect(sortTypeLabel({ by: 'date', direction: 'asc' })).toBe('Por data');
    expect(sortTypeLabel({ by: 'quantity', direction: 'asc' })).toBe('Por quantidade');
    expect(sortDirectionLabel({ by: 'name', direction: 'asc' })).toBe('A → Z');
    expect(sortDirectionLabel({ by: 'name', direction: 'desc' })).toBe('Z → A');
    expect(sortDirectionLabel({ by: 'date', direction: 'asc' })).toBe('Mais antigos');
    expect(sortDirectionLabel({ by: 'date', direction: 'desc' })).toBe('Mais recentes');
    expect(sortDirectionLabel({ by: 'quantity', direction: 'asc' })).toBe('Menos pacotes');
    expect(sortDirectionLabel({ by: 'quantity', direction: 'desc' })).toBe('Mais pacotes');
  });
});
