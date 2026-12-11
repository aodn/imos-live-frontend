import { SITE_MIN_DATE } from '@/constants';
import { THEME_COLORS } from '@/constants/theme';
import dayjs from 'dayjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildSiteDatePlotLine,
  buildSiteXAxis,
  getSiteTimeWindow,
  siteTimeOptions,
  siteTooltipHeader,
} from './siteChart';

afterEach(() => {
  vi.useRealTimers();
});

describe('getSiteTimeWindow', () => {
  it('spans SITE_MIN_DATE days before the selected date to the end of the latest day (UTC)', () => {
    const { from, to } = getSiteTimeWindow('2024-03-15', '2024-03-20', 'UTC');
    expect(SITE_MIN_DATE).toBe(30);
    expect(from.toISOString()).toBe('2024-02-14T00:00:00.000Z');
    expect(to.toISOString()).toBe('2024-03-21T00:00:00.000Z');
  });

  it("falls back to today's date when there is no latest date (UTC)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-10T12:00:00Z'));
    const { to } = getSiteTimeWindow('2024-06-01', undefined, 'UTC');
    expect(to.toISOString()).toBe('2024-06-11T00:00:00.000Z');
  });

  it('uses local midnights for LOCAL', () => {
    const { from, to } = getSiteTimeWindow('2024-03-15', '2024-03-20', 'LOCAL');
    expect(from.getTime()).toBe(dayjs('2024-03-15').subtract(30, 'day').valueOf());
    expect(to.getTime()).toBe(dayjs('2024-03-20').add(1, 'day').valueOf());
  });
});

describe('siteTooltipHeader', () => {
  const timestamp = Date.UTC(2024, 2, 15, 13, 5, 9);

  it('shows the time and the UTC label', () => {
    const html = siteTooltipHeader(timestamp, 'UTC');
    expect(html).toContain('<b>Time:</b> 2024-03-15 13:05:09 UTC');
  });

  it('labels local times as Local', () => {
    const html = siteTooltipHeader(timestamp, 'LOCAL');
    expect(html).toMatch(/<b>Time:<\/b> \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} Local/);
  });

  it('leaves the wrapping div open for the caller to append rows', () => {
    expect(siteTooltipHeader(timestamp, 'UTC')).toMatch(/^<div[^>]*>.*<br\/>$/);
  });
});

describe('buildSiteDatePlotLine', () => {
  it('marks the selected date at UTC midnight with a dated label', () => {
    const line = buildSiteDatePlotLine('2024-03-15', 'UTC');
    expect(line.value).toBe(Date.UTC(2024, 2, 15));
    expect(line.label?.text).toBe('15 Mar 2024');
    expect(line.dashStyle).toBe('Dash');
    expect(line.color).toBe(THEME_COLORS.primary);
  });

  it('marks local midnight for LOCAL', () => {
    const line = buildSiteDatePlotLine('2024-03-15', 'LOCAL');
    expect(line.value).toBe(dayjs('2024-03-15').valueOf());
    expect(line.label?.text).toBe('15 Mar 2024');
  });
});

describe('buildSiteXAxis', () => {
  it('is a linear datetime axis with a 1 hour minRange', () => {
    const axis = buildSiteXAxis('2024-03-15', 'UTC');
    expect(axis.type).toBe('datetime');
    expect(axis.ordinal).toBe(false);
    expect(axis.minRange).toBe(60 * 60 * 1000);
  });

  it('carries the selected-date plot line', () => {
    expect(buildSiteXAxis('2024-03-15', 'UTC').plotLines).toEqual([
      buildSiteDatePlotLine('2024-03-15', 'UTC'),
    ]);
  });
});

describe('siteTimeOptions', () => {
  it('enables useUTC only for UTC', () => {
    expect(siteTimeOptions('UTC')).toEqual({ useUTC: true });
    expect(siteTimeOptions('LOCAL')).toEqual({ useUTC: false });
  });
});
