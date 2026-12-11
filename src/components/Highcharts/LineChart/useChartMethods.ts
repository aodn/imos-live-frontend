import type HighchartsReact from 'highcharts-react-official';
import { useCallback } from 'react';
import type { SeriesData } from '../type';
import { DEFAULT_THEME, processSeries } from '../utils';

export function useChartMethods(chartRef: React.RefObject<HighchartsReact.RefObject | null>) {
  // Replaces every series in one redraw.
  const updateSeries = useCallback(
    (newSeries: SeriesData[]) => {
      const chart = chartRef.current?.chart;
      if (!chart) return;

      while (chart.series.length > 0) {
        chart.series[0].remove(false);
      }
      processSeries(newSeries, DEFAULT_THEME.colors).forEach(series =>
        chart.addSeries(series, false),
      );
      chart.redraw();
    },
    [chartRef],
  );

  const getChartInstance = useCallback(() => chartRef.current?.chart || null, [chartRef]);

  return { updateSeries, getChartInstance };
}
