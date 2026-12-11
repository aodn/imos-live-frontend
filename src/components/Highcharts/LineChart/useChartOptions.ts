import { useMemo } from 'react';
import type { LineChartProps } from '../type';
import {
  DEFAULT_THEME,
  buildChartConfig,
  buildTitleConfig,
  buildAxisConfig,
  processSeries,
  buildTooltipConfig,
  buildLegendConfig,
  buildPlotOptionsConfig,
  buildExportingConfig,
  buildRangeSelectorConfig,
  buildNavigatorConfig,
  buildScrollbarConfig,
} from '../utils';

export function useChartOptions(props: LineChartProps) {
  const {
    title = 'Line Chart',
    subtitle,
    series,
    width = '100%',
    height = 400,
    responsive = true,
    responsiveRules,
    xAxis,
    yAxis,
    theme,
    animation = { enabled: true, duration: 1000 },
    tooltip,
    legend = { enabled: true },
    plotOptions,
    zoomType,
    panKey = 'shift',
    panning = false,
    rangeSelector,
    navigator,
    scrollbar,
    exporting = { enabled: true },
    boost = false,
    turboThreshold = 1000,
    onChartLoad,
    onRedraw,
    onRangeSelect,
    accessibility,
    chart,
    time,
  } = props;

  const themedColors = useMemo(() => theme?.colors || DEFAULT_THEME.colors, [theme?.colors]);

  return useMemo(() => {
    const chartOptions: Highcharts.Options = {
      chart: {
        ...buildChartConfig(
          width,
          height,
          zoomType,
          panKey,
          panning,
          animation,
          theme,
          rangeSelector,
          onChartLoad,
          onRedraw,
        ),
        ...chart,
      },

      time,

      ...buildTitleConfig(title, subtitle, theme),

      colors: themedColors,
      xAxis: buildAxisConfig(xAxis, theme),
      yAxis: buildAxisConfig(yAxis, theme),

      series: processSeries(series, themedColors),

      tooltip: buildTooltipConfig(tooltip, theme),
      legend: buildLegendConfig(legend, theme),
      plotOptions: buildPlotOptionsConfig(animation, turboThreshold, boost, plotOptions),

      rangeSelector: buildRangeSelectorConfig(rangeSelector, theme),
      navigator: buildNavigatorConfig(navigator, theme),
      scrollbar: buildScrollbarConfig(scrollbar, theme),

      boost: boost
        ? {
            enabled: true,
            useGPUTranslations: true,
            seriesThreshold: 1,
          }
        : undefined,

      exporting: buildExportingConfig(exporting) as Highcharts.ExportingOptions,

      accessibility: {
        enabled: true,
        ...accessibility,
      },

      responsive: responsive
        ? {
            rules: [
              {
                condition: { maxWidth: 500 },
                chartOptions: {
                  legend: {
                    layout: 'horizontal',
                    align: 'center',
                    verticalAlign: 'bottom',
                  },
                },
              },
              ...(responsiveRules ?? []),
            ],
          }
        : undefined,

      credits: { enabled: false },
    };

    // Visible-range events, also used when the range buttons live outside the chart
    if (onRangeSelect) {
      chartOptions.xAxis ??= {};
      const xAxisConfig = Array.isArray(chartOptions.xAxis)
        ? chartOptions.xAxis[0]
        : chartOptions.xAxis;

      xAxisConfig.events = {
        ...xAxisConfig.events,
        afterSetExtremes(event: Highcharts.AxisSetExtremesEventObject) {
          if (event.min !== undefined && event.max !== undefined) {
            onRangeSelect(event.min, event.max);
          }
        },
      };
    }

    return chartOptions;
  }, [
    title,
    subtitle,
    series,
    width,
    height,
    responsive,
    responsiveRules,
    xAxis,
    yAxis,
    theme,
    animation,
    tooltip,
    legend,
    plotOptions,
    zoomType,
    panKey,
    panning,
    rangeSelector,
    navigator,
    scrollbar,
    exporting,
    boost,
    chart,
    time,
    turboThreshold,
    onChartLoad,
    onRedraw,
    onRangeSelect,
    accessibility,
    themedColors,
  ]);
}
