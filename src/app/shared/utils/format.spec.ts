import {
  daysAgoLabel,
  formatAmount,
  formatBrl,
  formatDayMonth,
  formatFullDate,
  monthLabel,
  monthName,
  packagesLabel,
} from './format';

describe('format', () => {
  it('RN-UTIL-4: formatBrl uses comma and no thousands separator', () => {
    expect(formatBrl(2)).toBe('R$ 2,00');
    expect(formatBrl(1234.5)).toBe('R$ 1234,50');
    expect(formatBrl(null)).toBe('R$ 0,00');
  });

  it('RF-MON-6: formatAmount is empty for null or zero', () => {
    expect(formatAmount(6)).toBe('6,00');
    expect(formatAmount(0)).toBe('');
    expect(formatAmount(null)).toBe('');
  });

  it('RN-UTIL-5/6: dates', () => {
    expect(formatDayMonth('2026-11-05')).toBe('05/11');
    expect(formatDayMonth(null)).toBe('');
    expect(formatFullDate('2026-11-05')).toBe('05/11/2026');
    expect(formatFullDate(null)).toBe('');
  });

  it('RN-UTIL-8: month names', () => {
    expect(monthName('2026-03')).toBe('março');
    expect(monthLabel('2026-11')).toBe('novembro 2026');
  });

  it('RN-UTIL-9: plural', () => {
    expect(packagesLabel(1)).toBe('1 pacote');
    expect(packagesLabel(3)).toBe('3 pacotes');
  });

  it('RF-PCK-5: days label, negative kept as in the artifact', () => {
    expect(daysAgoLabel(0)).toBe('hoje');
    expect(daysAgoLabel(1)).toBe('há 1 dia');
    expect(daysAgoLabel(8)).toBe('há 8 dias');
    expect(daysAgoLabel(-2)).toBe('há -2 dias');
  });
});
