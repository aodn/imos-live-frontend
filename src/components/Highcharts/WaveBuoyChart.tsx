import { getWaveBuoyDetails, siteLatestDateQueryOptions } from '@/api';
import { PRODUCT, SITE_MIN_DATE, TIMEZONE_LABELS } from '@/constants';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import type { SiteFeature } from '@/types';
import type { TIMEZONE } from '@/store';
import { toSiteChartData } from '@/helpers';
import { utcToTimezoneString } from '@/utils';
import { useDidMountEffect } from '@/hooks';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useRef } from 'react';
import {
  buoyDataDirectionVariant,
  noneDirectionVariants,
  PRIMARY_COLOR,
  readableVariantName,
  VariantReadableName,
} from './config';
import { ObservationPanel } from './LatestObservation';
import { SiteChartHeader } from './SiteChartHeader';
import { SiteChartSkeleton } from './SiteChartSkeleton';
import { ChartRangeBar } from './ChartRangeBar';
import { ExportMenu } from './ExportMenu';
import { runChartExport } from './utils';
import { useSiteChartRange } from './useSiteChartRange';
import { formatRangeLabel } from './utils/siteReading';
import { buildObservationData } from './utils/observationData';
import { LineChart } from './LineChart';
import type {
  ExportFormat,
  LineChartExposedMethods,
  SeriesData,
  TooltipFormatterContext,
} from './type';
import { generateSeriesStyles, processDirectionData } from './utils';
import { useMapUIStore } from '@/store';
import type Highcharts from 'highcharts/highstock';

dayjs.extend(utc);

const WAVE_BUOY_DATA_GAP_THRESHOLD_MS = 60 * 60 * 1000;

type WaveBuoyChartProps = {
  waveBuoysData: Omit<SiteFeature, 'type'>[];
  showDirection?: boolean;
  onClose?: () => void;
};

// HTML string for the shared tooltip. Iterate every point at the hovered x (shared
// tooltip) so both the wave-height line and the direction strip contribute — otherwise
// the single `context.point` resolves to just one series and hovering an arrow would
// only show wave height. The direction series shows direction + period; others wave height.
function buildBuoyTooltipHTML(context: TooltipFormatterContext, timezone: TIMEZONE): string {
  const points = context.points ?? (context.point ? [context.point] : []);
  if (points.length === 0) return '';

  const datetime = utcToTimezoneString(points[0].x as number, timezone, 'YYYY-MM-DD HH:mm:ss');
  let html = `<div style="font-size: 12px;"><b>Time:</b> ${datetime} ${TIMEZONE_LABELS[timezone]}<br/>`;

  for (const point of points) {
    if (point.series.name === VariantReadableName[buoyDataDirectionVariant]) {
      // direction + period are read straight off the point (set in processDirectionData):
      // dataGrouping re-anchors the grouped point's x, so a by-timestamp lookup would miss.
      const pointOptions = point.options as { direction?: number; wavePeriod?: number | null };
      const wavePeriod = pointOptions.wavePeriod ?? null;
      const direction = pointOptions.direction ?? point.y;
      html += `<span style="color:${point.color}">●</span> <b>${VariantReadableName.SSWMD}:</b> ${direction?.toFixed(1)}° (to)<br/><span style="color:${point.color}">●</span> <b>${VariantReadableName.WPFM}:</b> ${wavePeriod} s<br/>`;
    } else {
      html += `<span style="color:${point.color}">●</span> <b>${VariantReadableName.WSSH}:</b> ${point.y?.toFixed(2)} m<br/>`;
    }
  }

  return html + '</div>';
}

// Primary wave-height axis. When arrows are shown it shrinks to 85% and a hidden
// strip axis is appended at the bottom to position the direction arrows.
function buildWaveYAxisConfig(showDirection?: boolean): Highcharts.YAxisOptions[] {
  const primary: Highcharts.YAxisOptions = {
    gridLineWidth: 1,
    lineWidth: 0,
    tickWidth: 0,
    title: { text: 'Wave Height (m)' },
    labels: { style: { fontSize: '12px' } },
    offset: 0,
    ...(showDirection ? { height: '85%', top: '5%' } : {}),
  };

  if (!showDirection) return [primary];

  const arrowAxis: Highcharts.YAxisOptions = {
    title: { text: undefined },
    labels: { enabled: false },
    gridLineWidth: 0,
    lineWidth: 0,
    tickWidth: 0,
    visible: false,
    height: '10%',
    top: '90%',
    min: -1, // Fixed range for arrow positioning
    max: 1,
    offset: 0,
  };

  return [primary, arrowAxis];
}

// Dashed plot line marking the selected date — shared by the initial x-axis config
// and the imperative date update (see useDidMountEffect on selectedDate).
function buildBuoyDatePlotLine(
  selectedDate: string,
  timezone: TIMEZONE,
): Highcharts.XAxisPlotLinesOptions {
  const date = timezone === 'UTC' ? dayjs.utc(selectedDate) : dayjs(selectedDate);
  return {
    value: date.valueOf(),
    color: PRIMARY_COLOR,
    width: 2,
    dashStyle: 'Dash',
    zIndex: 5,
    label: {
      text: date.format('D MMM YYYY'),
      rotation: 0,
      align: 'center',
      verticalAlign: 'top',
      y: -6,
      style: { color: PRIMARY_COLOR, fontWeight: 'bold', fontSize: '12px' },
    },
  };
}

// X axis with the dashed plot line marking the selected date.
function buildBuoyXAxisConfig(selectedDate: string, timezone: TIMEZONE): Highcharts.XAxisOptions {
  return {
    type: 'datetime',
    // Highstock's default ordinal axis spaces points evenly by index and derives tick
    // labels from those positions, which can make label time-deltas look inconsistent
    // whenever a buoy's data isn't perfectly regular. Disabling ordinal makes the axis a
    // true linear time scale so tick labels land on evenly-spaced, "nice" time intervals.
    ordinal: false,
    labels: { format: '{value:%b %e %H:%M}' },
    offset: 0,
    // When no xAxis.minRange is set, Highcharts Stock auto-computes it as roughly 5× the data point interval for the loaded series.
    // For buoys that report every 3–6 hours, this gives a minRange of ~15–30 hours — larger than 6H or 12H, so Highcharts silently
    // rejects those zoom levels. Buoys with hourly or sub-hourly data land below 24H, so all buttons work. Therefore, we set this as 1 hour.
    minRange: 3600 * 1000,
    plotLines: [buildBuoyDatePlotLine(selectedDate, timezone)],
  };
}

export function WaveBuoyChart({ waveBuoysData, showDirection, onClose }: WaveBuoyChartProps) {
  // toWaveBuoyChartData throws on empty input. Compute defensively so hooks below
  // stay in the same order across renders; render-time guard happens after the hooks.
  const buoyChartData = useMemo(
    () => (waveBuoysData.length > 0 ? toSiteChartData(waveBuoysData) : null),
    [waveBuoysData],
  );
  const buoy = buoyChartData?.site ?? '';
  const selectedDate = useMapUIStore(s => s.date);
  const timezone = useMapUIStore(s => s.timezone);
  const chartRef = useRef<LineChartExposedMethods>(null);

  const { data: latestWaveBuoyDate, isLoading: isLatestWaveBuoyDateLoading } = useQuery(
    siteLatestDateQueryOptions(PRODUCT.WAVE_BUOYS, timezone),
  );

  const { from, to } = useMemo(() => {
    const parse = timezone === 'UTC' ? dayjs.utc : dayjs;
    const end = parse(latestWaveBuoyDate ?? utcToTimezoneString(new Date(), timezone)).add(
      1,
      'day',
    ); // Include the full selectedDate day
    const start = parse(selectedDate).subtract(SITE_MIN_DATE, 'day'); // Start from 30 days before the selected date
    return { from: start.toDate(), to: end.toDate() };
  }, [selectedDate, latestWaveBuoyDate, timezone]);

  const {
    isLoading,
    isError,
    data: feature,
  } = useQuery({
    queryKey: ['waveBuoyDetails', buoy, from.toISOString(), to.toISOString()],
    queryFn: () => {
      return getWaveBuoyDetails(from, to, buoy);
    },
    // Wait for latestWaveBuoyDate so `to` is final on first fetch — otherwise we'd
    // fire once with the today's-date fallback and refetch when the date resolves.
    enabled: !!buoy && !isLatestWaveBuoyDateLoading,
  });

  const isFeatureEmpty = !feature || !feature.properties;

  const seriesData: SeriesData[] = useMemo(() => {
    if (isFeatureEmpty) return [];

    const properties = feature.properties;

    // Buoys typically report wave height under one of WSSH/WHTH — pick the first
    // variant with data. If both exist the order in noneDirectionVariants wins.
    const seriesStyles = generateSeriesStyles(noneDirectionVariants);
    const regularVariant = noneDirectionVariants.find(
      variant => (properties[variant] ?? []).length > 0,
    );
    const regularSeries = regularVariant
      ? {
          data: properties[regularVariant],
          ...seriesStyles[regularVariant],
          // legend label uses the readable name (e.g. SSWMD → "wave direction") rather than the variant code.
          name: readableVariantName(regularVariant),
          yAxis: 0,
        }
      : null;

    const directionSeries = showDirection
      ? processDirectionData(properties[buoyDataDirectionVariant] ?? [], properties.WPFM)
      : null;

    return [regularSeries, directionSeries].filter((s): s is SeriesData => s !== null);
  }, [feature?.properties, isFeatureEmpty, showDirection]);

  const observationData = useMemo(
    () => (isFeatureEmpty ? [] : buildObservationData(feature)),
    [feature, isFeatureEmpty],
  );
  const lastReading = useMemo(() => {
    const times = observationData.flatMap(f =>
      typeof f.timeStamp === 'number' ? [f.timeStamp] : [],
    );
    return times.length > 0 ? Math.max(...times) : undefined;
  }, [observationData]);

  const {
    buttons,
    activeIndex,
    range,
    selectButton,
    handleChartLoad,
    handleRangeSelect,
    getFilenameRange,
  } = useSiteChartRange(chartRef, seriesData, timezone);

  const tooltipFormatter = useCallback(
    (context: TooltipFormatterContext) => buildBuoyTooltipHTML(context, timezone),
    [timezone],
  );

  const yAxisConfig = useMemo(() => buildWaveYAxisConfig(showDirection), [showDirection]);

  const xAxisConfig = useMemo(
    () => buildBuoyXAxisConfig(selectedDate, timezone),
    [selectedDate, timezone],
  );

  useDidMountEffect(() => {
    chartRef.current?.updateSeries(seriesData);
  }, [seriesData]);

  useDidMountEffect(() => {
    const chart = chartRef.current?.getChartInstance();
    if (!chart) return;
    chart.xAxis[0]?.update({ plotLines: [buildBuoyDatePlotLine(selectedDate, timezone)] });
    chart.update(
      {
        // @ts-expect-error — `useUTC` is a valid runtime `time` option; the public type omits it.
        time: { useUTC: timezone === 'UTC' },
        tooltip: {
          formatter: function (this: TooltipFormatterContext) {
            return buildBuoyTooltipHTML(this, timezone);
          } as unknown as Highcharts.TooltipFormatterCallbackFunction,
        },
      },
      true,
    );
  }, [selectedDate, timezone]);

  const handleExport = useCallback(
    (format: ExportFormat) => runChartExport(chartRef.current?.getChartInstance(), format),
    [],
  );

  // Render-time guard for the defensive empty-data case (see useMemo on buoyChartData).
  if (!buoyChartData) return null;
  const [lng, lat] = buoyChartData.geometry.coordinates;
  if (isLoading || (isLatestWaveBuoyDateLoading && !isError)) {
    return (
      <div className="flex w-full flex-col gap-4">
        <SiteChartHeader site={buoy} lat={lat} lng={lng} onClose={onClose} />
        <SiteChartSkeleton label="Loading wave data…" cards={2} />
      </div>
    );
  }
  if (isError || isFeatureEmpty) {
    const message = isError
      ? 'Sorry! Failed to load data for this buoy.'
      : 'Sorry! No Data for this buoy.';
    return (
      <div>
        <SiteChartHeader site={buoy} lat={lat} lng={lng} onClose={onClose} />
        <p className="pt-2">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <SiteChartHeader
        site={buoy}
        lat={lat}
        lng={lng}
        lastReading={lastReading}
        onClose={onClose}
        actions={
          // Export is hidden on mobile to make room for the close button.
          <div className="max-md:hidden">
            <ExportMenu onExport={handleExport} />
          </div>
        }
      />
      <ObservationPanel observationData={observationData} />
      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm md:p-4">
        <ChartRangeBar
          rangeLabel={range ? formatRangeLabel(range.min, range.max, timezone) : null}
          buttons={buttons}
          activeIndex={activeIndex}
          onSelect={selectButton}
        />
        <LineChart
          ref={chartRef}
          // Drive updates imperatively via the ref (see useDidMountEffect above) instead of
          // re-rendering from props: an in-place chart.update after a series swap resets the zoom.
          allowChartUpdate={false}
          width={'100%'}
          height={500}
          series={seriesData}
          // The header above shows the site name.
          title=""
          turboThreshold={4000}
          onChartLoad={handleChartLoad}
          onRangeSelect={handleRangeSelect}
          navigator={{
            enabled: true,
            height: 50,
            margin: 10,
          }}
          chart={{
            marginTop: 28,
            marginBottom: 40,
            spacing: [10, 10, 10, 10],
          }}
          // @ts-expect-error — `useUTC` is a valid runtime `time` option; the public type omits it.
          time={{ useUTC: timezone === 'UTC' }}
          scrollbar={{ enabled: true, height: 20 }}
          responsive={true}
          xAxis={xAxisConfig}
          yAxis={yAxisConfig}
          plotOptions={{
            series: {
              clip: true,
              cropThreshold: 0,
              gapSize: WAVE_BUOY_DATA_GAP_THRESHOLD_MS,
              gapUnit: 'value',
            },
          }}
          legend={{ enabled: false }}
          exporting={{
            enabled: true,
            selectedDate,
            title: buoy,
            filename: () => {
              const { min, max } = getFilenameRange() ?? {};
              return min && max ? `${buoy}-waves_${min}_${max}` : `${buoy}-waves`;
            },
            formats: ['png', 'csv', 'xls'],
            // The header's export menu replaces the chart's own button.
            buttons: { contextButton: { enabled: false } },
          }}
          tooltip={{
            shared: true,
            split: false,
            useHTML: true,
            customFormatter: tooltipFormatter,
          }}
        />
      </div>
    </div>
  );
}
