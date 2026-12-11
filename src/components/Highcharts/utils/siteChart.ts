import { SITE_MIN_DATE, TIMEZONE_LABELS } from '@/constants';
import type { TIMEZONE } from '@/store';
import { utcToTimezoneString } from '@/utils';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import type Highcharts from 'highcharts/highstock';
import { THEME_COLORS } from '@/constants/theme';
import type { TooltipFormatterContext } from '../type';

dayjs.extend(utc);

// Gaps longer than this break the line instead of being joined.
export const SITE_DATA_GAP_THRESHOLD_MS = 60 * 60 * 1000;

// Chart props shared by the buoy and mooring charts.
export const SITE_NAVIGATOR = { enabled: true, height: 50, margin: 10 };
export const SITE_SCROLLBAR = { enabled: true, height: 20 };
export const SITE_CHART_OPTIONS: Partial<Highcharts.ChartOptions> = {
  marginTop: 28,
  marginBottom: 40,
  spacing: [10, 10, 10, 10],
};
export const SITE_PLOT_OPTIONS: Highcharts.PlotOptions = {
  series: {
    clip: true,
    cropThreshold: 0,
    gapSize: SITE_DATA_GAP_THRESHOLD_MS,
    gapUnit: 'value',
  },
};

// `useUTC` is a valid runtime `time` option, but the public type omits it.
export function siteTimeOptions(timezone: TIMEZONE): Highcharts.TimeOptions {
  return {
    // @ts-expect-error — see above.
    useUTC: timezone === 'UTC',
  };
}

// Data window to fetch: SITE_MIN_DATE days before the selected date, up to the end of the latest day.
export function getSiteTimeWindow(
  selectedDate: string,
  latestDate: string | undefined,
  timezone: TIMEZONE,
): { from: Date; to: Date } {
  const parse = timezone === 'UTC' ? dayjs.utc : dayjs;
  const end = parse(latestDate ?? utcToTimezoneString(new Date(), timezone)).add(1, 'day');
  const start = parse(selectedDate).subtract(SITE_MIN_DATE, 'day');
  return { from: start.toDate(), to: end.toDate() };
}

// Dashed plot line marking the selected date.
export function buildSiteDatePlotLine(
  selectedDate: string,
  timezone: TIMEZONE,
): Highcharts.XAxisPlotLinesOptions {
  const date = timezone === 'UTC' ? dayjs.utc(selectedDate) : dayjs(selectedDate);
  return {
    value: date.valueOf(),
    color: THEME_COLORS.primary,
    width: 2,
    dashStyle: 'Dash',
    zIndex: 5,
    label: {
      text: date.format('D MMM YYYY'),
      rotation: 0,
      align: 'center',
      verticalAlign: 'top',
      y: -6,
      style: { color: THEME_COLORS.primary, fontWeight: 'bold', fontSize: '12px' },
    },
  };
}

// X axis with the dashed plot line marking the selected date.
export function buildSiteXAxis(selectedDate: string, timezone: TIMEZONE): Highcharts.XAxisOptions {
  return {
    type: 'datetime',
    // Highstock's default ordinal axis spaces points evenly by index, so tick labels look
    // uneven when data arrives at irregular intervals. Disabling it gives a linear time scale.
    ordinal: false,
    labels: { format: '{value:%b %e %H:%M}' },
    offset: 0,
    // Without this, Highstock derives a minRange of ~5x the point interval (15-30h for buoys
    // reporting every 3-6h) and silently rejects the 6H and 12H zoom levels.
    minRange: 3600 * 1000,
    plotLines: [buildSiteDatePlotLine(selectedDate, timezone)],
  };
}

// Updates the date plot line, time zone and tooltip on a chart that never re-applies its options.
export function applySiteChartDate(
  chart: Highcharts.Chart,
  selectedDate: string,
  timezone: TIMEZONE,
  formatTooltip: (context: TooltipFormatterContext) => string,
) {
  chart.xAxis[0]?.update({ plotLines: [buildSiteDatePlotLine(selectedDate, timezone)] });
  chart.update(
    {
      time: siteTimeOptions(timezone),
      tooltip: {
        formatter: function (this: TooltipFormatterContext) {
          return formatTooltip(this);
        } as unknown as Highcharts.TooltipFormatterCallbackFunction,
      },
    },
    true,
  );
}

// Time header line shared by the site tooltips.
export function siteTooltipHeader(timestamp: number, timezone: TIMEZONE): string {
  const datetime = utcToTimezoneString(timestamp, timezone, 'YYYY-MM-DD HH:mm:ss');
  return `<div style="font-size: 12px;"><b>Time:</b> ${datetime} ${TIMEZONE_LABELS[timezone]}<br/>`;
}
