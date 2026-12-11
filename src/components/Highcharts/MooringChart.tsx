import { getEstuarineMooringDetails, getMooringDetails, siteLatestDateQueryOptions } from '@/api';
import { PRODUCT, SITE_MIN_DATE, TIMEZONE_LABELS, type MooringProduct } from '@/constants';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import type {
  EstuarineMooringSiteDetailsFeature,
  MooringDataVariants,
  MooringSiteDetailsFeature,
  SiteFeature,
} from '@/types';
import type { TIMEZONE } from '@/store';
import { toMooringChannels, toSiteChartData, type MooringChannel } from '@/helpers';
import { utcToTimezoneString } from '@/utils';
import { Dropdown } from '@/components/Dropdown';
import { useDidMountEffect } from '@/hooks';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useRef, useState } from 'react';
import { colors, PRIMARY_COLOR } from './config';
import { LineChart } from './LineChart';
import type {
  ExportFormat,
  LineChartExposedMethods,
  SeriesData,
  TooltipFormatterContext,
} from './type';
import { ObservationPanel, type ObservationData } from './LatestObservation';
import { SiteChartHeader } from './SiteChartHeader';
import { SiteChartSkeleton } from './SiteChartSkeleton';
import { ChartRangeBar } from './ChartRangeBar';
import { ExportMenu } from './ExportMenu';
import { runChartExport } from './utils';
import { useSiteChartRange } from './useSiteChartRange';
import { formatRangeLabel } from './utils/siteReading';
import { useMapUIStore } from '@/store';
import type Highcharts from 'highcharts/highstock';

dayjs.extend(utc);

const MOORING_DATA_GAP_THRESHOLD_MS = 60 * 60 * 1000;

// Stable fallback so memos and effects don't re-run on every render while loading.
const NO_CHANNELS: MooringChannel[] = [];

type MooringVariableMeta = { key: MooringDataVariants; label: string; unit: string };

type MooringDetailsFeature = MooringSiteDetailsFeature | EstuarineMooringSiteDetailsFeature;

type MooringChartConfig = {
  getDetails: (from: Date, to: Date, id: string) => Promise<MooringDetailsFeature>;
  variables: readonly MooringVariableMeta[];
};

const MOORING_CHART_CONFIG: Record<MooringProduct, MooringChartConfig> = {
  [PRODUCT.MOORING_TIMESERIES_REALTIME]: {
    getDetails: getMooringDetails,
    variables: [
      { key: 'TEMP', label: 'Temperature', unit: '°C' },
      { key: 'PSAL', label: 'Salinity', unit: '' },
      { key: 'DOX1', label: 'Dissolved O₂', unit: 'µmol L⁻¹' },
    ],
  },
  [PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC]: {
    getDetails: getEstuarineMooringDetails,
    variables: [
      { key: 'TEMP', label: 'Temperature', unit: '°C' },
      { key: 'PSAL', label: 'Salinity', unit: '' },
      { key: 'CPHL', label: 'Chlorophyll-a', unit: 'mg m⁻³' },
      { key: 'DOXS', label: 'Dissolved O₂ sat.', unit: '%' },
      { key: 'TURB', label: 'Turbidity', unit: 'FNU' },
      { key: 'FDOM', label: 'fDOM', unit: 'QSU' },
      { key: 'PHYCO', label: 'Phycoerythrin', unit: 'mg m⁻³' },
      { key: 'FLUSI', label: 'Spectral shift index (FSI)', unit: '' },
    ],
  },
};

// For `select`, so the cache keeps the raw API response. Stable so it only re-runs on new data.
function selectChannels(feature?: MooringDetailsFeature): MooringChannel[] {
  return toMooringChannels(feature?.properties);
}

type MooringChartProps = {
  product: MooringProduct;
  mooringData: Omit<SiteFeature, 'type'>[];
  onClose?: () => void;
};

// Shared tooltip for the active variable: one row per depth, values labelled with
// the variable's unit.
function buildMooringTooltipHTML(
  context: TooltipFormatterContext,
  unit: string,
  timezone: TIMEZONE,
): string {
  const points = context.points ?? [context.point];
  const datetime = utcToTimezoneString(
    (points[0]?.x ?? context.point.x) as number,
    timezone,
    'YYYY-MM-DD HH:mm:ss',
  );

  let html = `<div style="font-size: 12px;"><b>Time:</b> ${datetime} ${TIMEZONE_LABELS[timezone]}<br/>`;
  for (const point of points) {
    const value = point.y?.toFixed(2) ?? '–';
    html += `<span style="color:${point.color}">●</span> ${point.series.name}: <b>${value}${unit ? ` ${unit}` : ''}</b><br/>`;
  }
  return html + '</div>';
}

// Dashed plot line marking the selected date — shared by the initial x-axis config
// and the imperative date update (see useDidMountEffect on selectedDate).
function buildMooringDatePlotLine(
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
function buildMooringXAxisConfig(
  selectedDate: string,
  timezone: TIMEZONE,
): Highcharts.XAxisOptions {
  return {
    type: 'datetime',
    // Mooring data arrives at irregular real-world intervals (15min to several hours).
    // Highstock's default ordinal axis spaces points evenly by index and derives tick
    // labels from those positions, which makes label time-deltas look inconsistent
    // (e.g. 2h then 1h) even though the pixel spacing looks even. Disabling ordinal
    // makes the axis a true linear time scale so tick labels land on evenly-spaced,
    // "nice" time intervals regardless of the underlying data gaps.
    ordinal: false,
    labels: { format: '{value:%b %e %H:%M}' },
    offset: 0,
    minRange: 3600 * 1000,
    plotLines: [buildMooringDatePlotLine(selectedDate, timezone)],
  };
}

// Y-axis title for a variable, e.g. "Temperature (°C)" (no unit for salinity).
function mooringYAxisTitle(variable: MooringVariableMeta): string {
  return variable.unit ? `${variable.label} (${variable.unit})` : variable.label;
}

// Single Y-axis titled with the active variable's unit.
function buildMooringYAxis(variable?: MooringVariableMeta): Highcharts.YAxisOptions[] {
  if (!variable) return [];
  return [
    {
      gridLineWidth: 1,
      lineWidth: 0,
      tickWidth: 0,
      title: { text: mooringYAxisTitle(variable) },
      labels: { style: { fontSize: '12px' } },
      offset: 0,
    },
  ];
}

export function MooringChart({ product, mooringData, onClose }: MooringChartProps) {
  const { getDetails, variables } = MOORING_CHART_CONFIG[product];
  const mooringChartData = useMemo(
    () => (mooringData.length > 0 ? toSiteChartData(mooringData) : null),
    [mooringData],
  );
  const site = mooringChartData?.site ?? '';
  const selectedDate = useMapUIStore(s => s.date);
  const timezone = useMapUIStore(s => s.timezone);
  const chartRef = useRef<LineChartExposedMethods>(null);
  // The single variable currently shown; defaults to temperature.
  const [selectedVar, setSelectedVar] = useState<MooringDataVariants>('TEMP');
  // The instrument currently shown, where the site can choose between several.
  const [selectedInstrument, setSelectedInstrument] = useState<string>();

  const { data: latestMooringDate, isLoading: isLatestMooringDateLoading } = useQuery(
    siteLatestDateQueryOptions(product, timezone),
  );

  const { from, to } = useMemo(() => {
    const parse = timezone === 'UTC' ? dayjs.utc : dayjs;
    const end = parse(latestMooringDate ?? utcToTimezoneString(new Date(), timezone)).add(1, 'day'); // Include the full selectedDate day
    const start = parse(selectedDate).subtract(SITE_MIN_DATE, 'day'); // Start from 30 days before the selected date
    return { from: start.toDate(), to: end.toDate() };
  }, [selectedDate, latestMooringDate, timezone]);

  const {
    isLoading,
    isError,
    data: channels = NO_CHANNELS,
  } = useQuery({
    queryKey: ['mooringDetails', product, site, from.toISOString(), to.toISOString()],
    queryFn: () => getDetails(from, to, site),
    select: selectChannels,
    // Wait for latestMooringDate so `to` is final on first fetch.
    enabled: !!site && !isLatestMooringDateLoading,
  });

  // Instruments with something to chart, so one without data can't leave the chart empty.
  const instruments = useMemo(() => {
    const names = channels
      .filter(c => variables.some(v => (c.variables[v.key]?.length ?? 0) > 0))
      .flatMap(c => (c.instrument ? [c.instrument] : []));
    return [...new Set(names)];
  }, [channels, variables]);

  // Falls back to the first instrument if this site doesn't have the chosen one. Stays
  // undefined for products that don't report instruments, which keeps all their channels.
  const activeInstrument = instruments.find(i => i === selectedInstrument) ?? instruments[0];

  const instrumentChannels = useMemo(
    () => channels.filter(c => c.instrument === activeInstrument),
    [channels, activeInstrument],
  );

  // Variables the active instrument has data for — only these get a selector option.
  const availableVars = useMemo(
    () =>
      variables.filter(v => instrumentChannels.some(c => (c.variables[v.key]?.length ?? 0) > 0)),
    [instrumentChannels, variables],
  );

  // The chart shows one variable at a time; fall back to the first available one
  // if the chosen variable has no data for this mooring or instrument.
  const activeVar = useMemo(
    () => availableVars.find(v => v.key === selectedVar) ?? availableVars[0],
    [availableVars, selectedVar],
  );
  // Latest active variable for callbacks/effects that run against the long-lived
  // (allowChartUpdate={false}) chart and must see the current value, not a stale closure.
  const activeVarRef = useRef(activeVar);
  activeVarRef.current = activeVar;

  // The depths reporting the active variable, each with a colour that stays the same when
  // switching variables.
  const activeChannels = useMemo(() => {
    if (!activeVar) return [];
    return instrumentChannels.flatMap((channel, i) => {
      const data = channel.variables[activeVar.key] ?? [];
      if (data.length === 0) return [];
      return [
        {
          label: `${channel.depth} m`,
          data,
          color: colors[i % colors.length],
        },
      ];
    });
  }, [instrumentChannels, activeVar]);

  const seriesData: SeriesData[] = useMemo(
    () =>
      activeChannels.map(({ label, data, color }) => ({
        name: label,
        data: [...data].sort((a, b) => a[0] - b[0]),
        color,
        type: 'line',
        lineWidth: 2,
        marker: { enabled: true, radius: 2, symbol: 'circle' },
        yAxis: 0,
      })),
    [activeChannels],
  );

  // Latest reading of the active variable at each depth, one card per line on the chart.
  const latestReadings = useMemo(
    () =>
      activeChannels.map(({ label, data, color }) => {
        const [timeStamp, value] = data[data.length - 1];
        return { label, color, timeStamp, value };
      }),
    [activeChannels],
  );

  const observationData: ObservationData = useMemo(
    () =>
      latestReadings.map(({ label, color, timeStamp, value }) => ({
        timeStamp,
        label: `${label} depth`,
        value: value?.toFixed(2),
        unit: activeVar?.unit,
        color,
      })),
    [latestReadings, activeVar],
  );

  const lastReading = useMemo(
    () =>
      latestReadings.length > 0 ? Math.max(...latestReadings.map(r => r.timeStamp)) : undefined,
    [latestReadings],
  );

  const yAxisConfig = useMemo(() => buildMooringYAxis(activeVar), [activeVar]);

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
    (context: TooltipFormatterContext) =>
      buildMooringTooltipHTML(context, activeVarRef.current?.unit ?? '', timezone),
    [timezone],
  );

  const xAxisConfig = useMemo(
    () => buildMooringXAxisConfig(selectedDate, timezone),
    [selectedDate, timezone],
  );

  useDidMountEffect(() => {
    const chart = chartRef.current?.getChartInstance();
    if (!chart || !activeVar) return;
    chart.yAxis[0]?.setTitle({ text: mooringYAxisTitle(activeVar) });
    chartRef.current?.updateSeries(seriesData);
  }, [seriesData]);

  useDidMountEffect(() => {
    const chart = chartRef.current?.getChartInstance();
    if (!chart) return;
    chart.xAxis[0]?.update({ plotLines: [buildMooringDatePlotLine(selectedDate, timezone)] });
    chart.update(
      {
        // @ts-expect-error — `useUTC` is a valid runtime `time` option; the public type omits it.
        time: { useUTC: timezone === 'UTC' },
        tooltip: {
          formatter: function (this: TooltipFormatterContext) {
            return buildMooringTooltipHTML(this, activeVarRef.current?.unit ?? '', timezone);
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

  // Render-time guard for the defensive empty-data case (see useMemo on mooringChartData).
  if (!mooringChartData) return null;
  const [lng, lat] = mooringChartData.geometry.coordinates;
  if (isLoading || (isLatestMooringDateLoading && !isError)) {
    return (
      <div className="flex w-full flex-col gap-4">
        <SiteChartHeader site={site} lat={lat} lng={lng} onClose={onClose} />
        <SiteChartSkeleton label="Loading mooring data…" cards={3} />
      </div>
    );
  }
  if (isError || seriesData.length === 0) {
    const message = isError
      ? 'Sorry! Failed to load data for this mooring.'
      : 'Sorry! No Data for this mooring.';
    return (
      <div>
        <SiteChartHeader site={site} lat={lat} lng={lng} onClose={onClose} />
        <p className="pt-2">{message}</p>
      </div>
    );
  }

  // Shown even with one instrument so the user can always see the data's source.
  const selectors = (instruments.length > 0 || availableVars.length > 1) && (
    <>
      {instruments.length > 0 && (
        <Dropdown
          key={activeInstrument}
          disabled={instruments.length === 1}
          size="sm"
          className="w-44 min-w-0"
          options={instruments.map(i => ({ value: i, label: i }))}
          initialValue={activeInstrument}
          onChange={value => setSelectedInstrument(value as string)}
        />
      )}
      {availableVars.length > 1 && (
        <Dropdown
          key={activeVar?.key}
          size="sm"
          className="w-44 min-w-0"
          options={availableVars.map(v => ({ value: v.key, label: v.label }))}
          initialValue={activeVar?.key}
          onChange={value => setSelectedVar(value as MooringDataVariants)}
        />
      )}
    </>
  );

  return (
    <div className="flex w-full flex-col gap-4">
      <SiteChartHeader
        site={site}
        lat={lat}
        lng={lng}
        lastReading={lastReading}
        onClose={onClose}
        actions={
          <>
            {selectors}
            {/* Export is hidden on mobile to make room for the close button. */}
            <div className="max-md:hidden">
              <ExportMenu onExport={handleExport} />
            </div>
          </>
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
              gapSize: MOORING_DATA_GAP_THRESHOLD_MS,
              gapUnit: 'value',
            },
          }}
          legend={{ enabled: true }}
          exporting={{
            enabled: true,
            selectedDate,
            title: site,
            filename: () => {
              const { min, max } = getFilenameRange() ?? {};
              return min && max ? `${site}_${min}_${max}` : `${site}`;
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
