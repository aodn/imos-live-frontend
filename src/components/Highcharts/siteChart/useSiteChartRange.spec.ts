// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LineChartExposedMethods, SeriesData } from '../type';
import { useSiteChartRange } from './useSiteChartRange';

// The utils barrel pulls in Highcharts modules that can't load under jsdom; the hook only needs dataRange.
vi.mock('../utils', () => import('../utils/dataRange'));

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const MIN = 60 * 1000;
const START = Date.UTC(2026, 0, 1);
const END = START + 14 * DAY;

// 14 days of data => buttons 1D, 3D, 1W, 2W, All.
const SERIES = [
  {
    data: [
      [START, 1],
      [END, 2],
    ],
  },
] as unknown as SeriesData[];
const IDX = { '1D': 0, '3D': 1, '1W': 2, '2W': 3, All: 4 };

function setup() {
  const setExtremes = vi.fn();
  const chart = {
    xAxis: [
      {
        getExtremes: () => ({ dataMin: START, dataMax: END, min: START, max: END }),
        setExtremes,
      },
    ],
  };
  const chartRef = {
    current: { getChartInstance: () => chart } as unknown as LineChartExposedMethods,
  };
  const hook = renderHook(() => useSiteChartRange(chartRef, SERIES, 'UTC'));
  return { ...hook, setExtremes, chart };
}

describe('useSiteChartRange', () => {
  it('builds buttons from the data span', () => {
    const { result } = setup();
    expect(result.current.buttons.map(b => b.text)).toEqual(['1D', '3D', '1W', '2W', 'All']);
  });

  it('has no active button before a range is reported', () => {
    expect(setup().result.current.activeIndex).toBe(-1);
  });

  it.each([
    ['1D', DAY],
    ['3D', 3 * DAY],
    ['1W', 7 * DAY],
    ['2W', 14 * DAY],
  ] as const)('activates %s when the visible range ends at the data end', (label, duration) => {
    const { result } = setup();
    act(() => result.current.handleRangeSelect(END - duration, END));
    expect(result.current.activeIndex).toBe(IDX[label]);
  });

  it('prefers the earlier button when two match the range', () => {
    const { result } = setup();
    act(() => result.current.handleRangeSelect(START, END));
    // 14 days is also the 2W duration, and the earlier button wins.
    expect(result.current.activeIndex).toBe(IDX['2W']);
  });

  it('matches within the one minute tolerance', () => {
    const { result } = setup();
    act(() => result.current.handleRangeSelect(END - DAY + MIN / 2, END - MIN / 2));
    expect(result.current.activeIndex).toBe(IDX['1D']);
  });

  it('does not match just outside the tolerance', () => {
    const { result } = setup();
    act(() => result.current.handleRangeSelect(END - DAY - 2 * MIN, END));
    expect(result.current.activeIndex).toBe(-1);
  });

  it('is inactive when the range does not end at the data end', () => {
    const { result } = setup();
    act(() => result.current.handleRangeSelect(END - 5 * DAY - DAY, END - 5 * DAY));
    expect(result.current.activeIndex).toBe(-1);
  });

  it('applies a button by zooming to its duration ending at the data end', () => {
    const { result, setExtremes } = setup();
    act(() => result.current.selectButton(IDX['3D']));
    expect(setExtremes).toHaveBeenCalledWith(END - 3 * DAY, END);
  });

  it('applies All from the data start', () => {
    const { result, setExtremes } = setup();
    act(() => result.current.selectButton(IDX.All));
    expect(setExtremes).toHaveBeenCalledWith(START, END);
  });

  it('applies the middle button on chart load and reports its range', () => {
    const { result, chart, setExtremes } = setup();
    act(() => result.current.handleChartLoad(chart as never));
    expect(setExtremes).toHaveBeenCalledWith(END - 7 * DAY, END);
    expect(result.current.range).toEqual({ min: START, max: END });
  });

  it('builds a filename range from the last reported range', () => {
    const { result } = setup();
    expect(result.current.getFilenameRange()).toBeNull();
    act(() => result.current.handleRangeSelect(START, END));
    expect(result.current.getFilenameRange()).toEqual({ min: '20260101', max: '20260115' });
  });
});
