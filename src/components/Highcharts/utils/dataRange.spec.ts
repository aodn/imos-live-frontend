import { describe, expect, it } from 'vitest';
import type { SeriesData } from '../type';
import {
  buttonDurationMs,
  calculateDataRange,
  calculateDateRange,
  generateDynamicButtons,
  type DataRange,
} from './dataRange';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function series(data: unknown[]): SeriesData {
  return { data } as unknown as SeriesData;
}

function rangeOfDays(days: number): DataRange {
  return { minTime: 0, maxTime: days * DAY, rangeDays: days, rangeHours: days * 24 };
}

const labels = (range: DataRange | null, minRange?: Parameters<typeof generateDynamicButtons>[1]) =>
  generateDynamicButtons(range, minRange).map(b => b.text);

describe('buttonDurationMs', () => {
  it.each([
    [{ type: 'hour', count: 6, text: '6H' }, 6 * HOUR],
    [{ type: 'day', count: 3, text: '3D' }, 3 * DAY],
    [{ type: 'day', count: 14, text: '2W' }, 14 * DAY],
    [{ type: 'week', count: 2, text: '2W' }, 14 * DAY],
    [{ type: 'month', count: 3, text: '3M' }, 90 * DAY],
    [{ type: 'year', count: 1, text: '1Y' }, 365 * DAY],
  ] as const)('%j spans %d ms', (button, expected) => {
    expect(buttonDurationMs(button)).toBe(expected);
  });

  it('defaults count to 1', () => {
    expect(buttonDurationMs({ type: 'day', text: '1D' })).toBe(DAY);
  });

  it('returns null for "all"', () => {
    expect(buttonDurationMs({ type: 'all', text: 'All' })).toBeNull();
  });
});

describe('generateDynamicButtons', () => {
  it('offers only All without a data range', () => {
    expect(labels(null)).toEqual(['All']);
  });

  it('drops buttons at or below the minRange label (default 12H)', () => {
    expect(labels(rangeOfDays(2))).toEqual(['1D', 'All']);
  });

  it('drops buttons longer than the data', () => {
    expect(labels(rangeOfDays(14))).toEqual(['1D', '3D', '1W', '2W', 'All']);
  });

  it('adds month and year buttons as the span grows', () => {
    expect(labels(rangeOfDays(400))).toEqual([
      '1D',
      '3D',
      '1W',
      '2W',
      '1M',
      '3M',
      '6M',
      '1Y',
      'All',
    ]);
  });

  it('includes a button when the span equals its duration', () => {
    expect(labels(rangeOfDays(7))).toContain('1W');
    expect(labels(rangeOfDays(6.9))).not.toContain('1W');
  });

  it('respects a custom minRange', () => {
    expect(labels(rangeOfDays(2), '6H')).toEqual(['12H', '1D', 'All']);
  });
});

describe('calculateDataRange', () => {
  it('returns null for empty input', () => {
    expect(calculateDataRange([])).toBeNull();
    expect(calculateDataRange([series([])])).toBeNull();
  });

  it('spans every series and reads both array and object points', () => {
    const result = calculateDataRange([
      series([
        [2 * DAY, 1],
        [3 * DAY, 2],
      ]),
      series([
        { x: DAY, y: 1 },
        { x: 5 * DAY, y: 2 },
      ]),
    ]);
    expect(result).toEqual({ minTime: DAY, maxTime: 5 * DAY, rangeDays: 4, rangeHours: 96 });
  });
});

describe('calculateDateRange', () => {
  it('returns nulls when there is nothing to measure', () => {
    expect(calculateDateRange([])).toEqual({ min: null, max: null });
    expect(calculateDateRange([series([])])).toEqual({ min: null, max: null });
  });

  it('uses the first and last point of each series', () => {
    expect(
      calculateDateRange([
        series([
          [10, 1],
          [20, 1],
        ]),
        series([
          [5, 1],
          [15, 1],
        ]),
      ]),
    ).toEqual({ min: 5, max: 20 });
  });
});
