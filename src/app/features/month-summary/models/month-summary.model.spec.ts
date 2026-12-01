import { Delivery } from '../../../core/deliveries';
import {
  SPREADSHEET_HEADER,
  addMonths,
  availableMonths,
  monthRows,
  monthTotals,
  spreadsheetFileName,
  spreadsheetRows,
} from './month-summary.model';

const d = (id: string, over: Partial<Delivery>): Delivery => ({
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

describe('month-summary model', () => {
  const deliveries = [
    d('a', { arrivalDate: '2026-11-03', quantity: 2, createdAt: 5 }),
    d('b', { arrivalDate: '2026-10-28', quantity: 3, status: 'picked_up', pickupDate: '2026-11-02', amountPaid: 6, paymentMethod: 'PIX' }),
    d('c', { arrivalDate: '2026-11-03', quantity: 1, createdAt: 2, status: 'picked_up', pickupDate: '2026-11-04', amountPaid: 2, paymentMethod: 'CARD' }),
    d('e', { arrivalDate: '2026-11-15', quantity: 4, status: 'picked_up', pickupDate: '2026-12-01', amountPaid: 8, paymentMethod: 'CASH' }),
  ];

  it('addMonths crosses years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('RF-MON-6: rows by arrival month, ordered by arrival date then createdAt', () => {
    expect(monthRows(deliveries, '2026-11').map((x) => x.id)).toEqual(['c', 'a', 'e']);
  });

  it('RF-MON-4: arrivals by arrival month; received by pickup month', () => {
    expect(monthTotals(deliveries, '2026-11')).toEqual({
      arrived: 7,
      stillStored: 2,
      received: 8,
      receivedBy: { PIX: 6, CASH: 0, CARD: 2 },
    });
    expect(monthTotals(deliveries, '2026-12')).toMatchObject({ arrived: 0, received: 8, receivedBy: { CASH: 8 } });
  });

  it('RF-MON-1 / RN-C4.3: artifact rule while the oldest month is unknown', () => {
    expect(availableMonths('2026-11', deliveries, null)).toEqual(['2026-12', '2026-11', '2026-10']);
  });

  it('RN-C4.2: continuous range from the oldest month to the latest month', () => {
    expect(availableMonths('2026-11', deliveries, '2026-07')).toEqual([
      '2026-12',
      '2026-11',
      '2026-10',
      '2026-09',
      '2026-08',
      '2026-07',
    ]);
  });

  it('RF-XLS-2: file name', () => {
    expect(spreadsheetFileName('2026-11')).toBe('Entregas novembro 2026.xlsx');
  });

  it('RF-XLS-3 / RN-C3: header and rows; VALOR A PAGAR uses amountPaid when picked up', () => {
    const rows = spreadsheetRows([deliveries[0], d('p', { quantity: 3, status: 'picked_up', pickupDate: '2026-11-20', amountPaid: 4.5, paymentMethod: 'CASH' })], 2);
    expect(rows[0]).toEqual([...SPREADSHEET_HEADER]);
    expect(rows[1]).toEqual(['ANA', '03/11/2026', 2, 4, '', '', '', 'NO ESTOQUE']);
    expect(rows[2]).toEqual(['ANA', '10/11/2026', 3, 4.5, '20/11/2026', 4.5, 'DINHEIRO', 'JÁ RETIRADO']);
  });
});
