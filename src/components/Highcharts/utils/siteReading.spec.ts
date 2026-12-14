import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatRangeLabel, formatReadingTime, isLiveReading } from './siteReading';

const HOUR = 60 * 60 * 1000;

describe('isLiveReading', () => {
  const NOW = Date.UTC(2026, 11, 5, 12, 0, 0);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('is live for a fresh reading', () => {
    expect(isLiveReading(NOW - 10 * 60 * 1000)).toBe(true);
  });

  it('is live exactly at the 6 hour boundary', () => {
    expect(isLiveReading(NOW - 6 * HOUR)).toBe(true);
  });

  it('is not live just past 6 hours', () => {
    expect(isLiveReading(NOW - 6 * HOUR - 1)).toBe(false);
  });

  it('treats a future timestamp as live', () => {
    expect(isLiveReading(NOW + HOUR)).toBe(true);
  });
});

describe('formatRangeLabel', () => {
  it('omits the start year when both ends share a year', () => {
    const min = Date.UTC(2026, 10, 26);
    const max = Date.UTC(2026, 11, 9);
    expect(formatRangeLabel(min, max, 'UTC')).toBe('26 Nov 2026 – 9 Dec 2026');
  });

  it('includes the start year when the range crosses years', () => {
    const min = Date.UTC(2025, 11, 20);
    const max = Date.UTC(2026, 0, 3);
    expect(formatRangeLabel(min, max, 'UTC')).toBe('20 Dec 2025 – 3 Jan 2026');
  });

  it('handles a single-day range', () => {
    const t = Date.UTC(2026, 5, 1, 3);
    expect(formatRangeLabel(t, t + HOUR, 'UTC')).toBe('1 Jun 2026 – 1 Jun 2026');
  });
});

describe('formatReadingTime', () => {
  it('formats a UTC reading with the UTC label', () => {
    expect(formatReadingTime(Date.UTC(2026, 11, 5, 11, 15), 'UTC')).toBe('5 Dec 2026, 11:15 UTC');
  });

  it('uses the Local label for the local timezone', () => {
    expect(formatReadingTime(Date.UTC(2026, 11, 5, 11, 15), 'LOCAL')).toMatch(
      /, \d{2}:\d{2} Local$/,
    );
  });
});
