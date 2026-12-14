import type { TIMEZONE } from '@/store';
import { utcToTimezoneString } from '@/utils';
import { formatRangeLabel } from '../utils/siteReading';
import type Highcharts from 'highcharts/highstock';
import { useCallback, useMemo, useRef, useState, type RefObject } from 'react';
import type { LineChartExposedMethods, SeriesData } from '../type';
import {
  buttonDurationMs,
  calculateDataRange,
  generateDynamicButtons,
  type DynamicButton,
} from '../utils';

type VisibleRange = { min: number; max: number };

// Tolerance when matching the visible range to a button, absorbing rounding.
const MATCH_TOLERANCE_MS = 60 * 1000;

// State for the range buttons above a site chart: which buttons exist, which one matches
// the visible range, and applying one. Callbacks read refs because the chart is created
// once and never re-applies its options (`allowChartUpdate={false}`).
export function useSiteChartRange(
  chartRef: RefObject<LineChartExposedMethods | null>,
  seriesData: SeriesData[],
  timezone: TIMEZONE,
) {
  const [range, setRange] = useState<VisibleRange | null>(null);

  const dataRange = useMemo(() => calculateDataRange(seriesData), [seriesData]);
  const buttons = useMemo(() => generateDynamicButtons(dataRange, '12H'), [dataRange]);
  // The middle button is the default view.
  const defaultIndex = buttons.length <= 2 ? buttons.length - 1 : Math.floor(buttons.length / 2);

  const buttonsRef = useRef(buttons);
  buttonsRef.current = buttons;
  const defaultIndexRef = useRef(defaultIndex);
  defaultIndexRef.current = defaultIndex;
  const timezoneRef = useRef(timezone);
  timezoneRef.current = timezone;
  const rangeRef = useRef<VisibleRange | null>(null);

  const applyButton = useCallback((chart: Highcharts.Chart, button: DynamicButton | undefined) => {
    const axis = chart.xAxis[0];
    if (!axis || !button) return;
    const { dataMin, dataMax } = axis.getExtremes();
    if (!Number.isFinite(dataMin) || !Number.isFinite(dataMax)) return;
    const duration = buttonDurationMs(button);
    axis.setExtremes(duration === null ? dataMin : Math.max(dataMin, dataMax - duration), dataMax);
  }, []);

  const selectButton = useCallback(
    (index: number) => {
      const chart = chartRef.current?.getChartInstance();
      if (chart) applyButton(chart, buttonsRef.current[index]);
    },
    [chartRef, applyButton],
  );

  const handleRangeSelect = useCallback((min: number, max: number) => {
    rangeRef.current = { min, max };
    setRange({ min, max });
  }, []);

  const handleChartLoad = useCallback(
    (chart: Highcharts.Chart) => {
      applyButton(chart, buttonsRef.current[defaultIndexRef.current]);
      const { min, max } = chart.xAxis[0].getExtremes();
      handleRangeSelect(min, max);
    },
    [applyButton, handleRangeSelect],
  );

  // Index of the button matching the visible range, or -1 after a manual navigator drag.
  const activeIndex = useMemo(() => {
    if (!range || !dataRange) return -1;
    if (Math.abs(range.max - dataRange.maxTime) > MATCH_TOLERANCE_MS) return -1;
    return buttons.findIndex(button => {
      const duration = buttonDurationMs(button);
      return duration === null
        ? Math.abs(range.min - dataRange.minTime) <= MATCH_TOLERANCE_MS
        : Math.abs(range.max - range.min - duration) <= MATCH_TOLERANCE_MS;
    });
  }, [range, dataRange, buttons]);

  // Visible range as YYYYMMDD for export filenames, read lazily at download time.
  const getFilenameRange = useCallback(() => {
    const visible = rangeRef.current;
    if (!visible) return null;
    return {
      min: utcToTimezoneString(visible.min, timezoneRef.current, 'YYYYMMDD'),
      max: utcToTimezoneString(visible.max, timezoneRef.current, 'YYYYMMDD'),
    };
  }, []);

  // Visible range label for the exported image, read lazily at download time.
  const getRangeLabel = useCallback(() => {
    const visible = rangeRef.current;
    return visible ? formatRangeLabel(visible.min, visible.max, timezoneRef.current) : undefined;
  }, []);

  return {
    buttons,
    activeIndex,
    range,
    selectButton,
    handleChartLoad,
    handleRangeSelect,
    getFilenameRange,
    getRangeLabel,
  };
}
