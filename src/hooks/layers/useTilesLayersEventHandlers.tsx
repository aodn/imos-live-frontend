import { type ClosePopupFn, createMapEventPriority, showPopup } from '@/helpers';
import type { RefObject } from 'react';
import { useCallback, useEffect, useMemo } from 'react';
import {
  WORLD_LAND_FILL_LAYER_ID,
  UNCLUSTERED_WAVE_BUOYS_LAYER_ID,
  UNCLUSTERED_ESTUARINE_MOORING_LAYER_ID,
  UNCLUSTERED_MOORING_LAYER_ID,
  SITE_CLUSTER_LAYER_ID,
  ZOOM_LIMIT_TEMP_POINTS_LAYER_ID,
} from '@/constants';
import { ClickedMapPopupContent } from '@/components';

type UseMapEventHandlersOptions = {
  map: RefObject<mapboxgl.Map | null>;
  oceanCurrentEnabled: boolean;
  heatmapEnabled: boolean;
  distanceMeasurementEnabled: boolean;
};

export function useTilesLayersEventHandlers({
  map,
  oceanCurrentEnabled,
  heatmapEnabled,
  distanceMeasurementEnabled,
}: UseMapEventHandlersOptions) {
  const { shouldHandleMapClick } = useMemo(
    () =>
      createMapEventPriority({
        map,
        distanceMeasurementEnabled,
        higherPriorityLayers: [
          SITE_CLUSTER_LAYER_ID,
          UNCLUSTERED_WAVE_BUOYS_LAYER_ID,
          UNCLUSTERED_MOORING_LAYER_ID,
          UNCLUSTERED_ESTUARINE_MOORING_LAYER_ID,
          ZOOM_LIMIT_TEMP_POINTS_LAYER_ID,
        ],
      }),
    [map, distanceMeasurementEnabled],
  );

  const handleMapClick = useCallback(
    (e: mapboxgl.MapMouseEvent) => {
      if (!map?.current || (!oceanCurrentEnabled && !heatmapEnabled)) return;

      if (!shouldHandleMapClick(e)) return;

      const { lngLat, point } = e;
      if (!lngLat || !point) return;

      const landFeatures = map.current.queryRenderedFeatures(point, {
        layers: [WORLD_LAND_FILL_LAYER_ID],
      });
      if (landFeatures.length > 0) return;

      showPopup({
        map,
        lngLat,
        glass: true,
        PopupContent: (closeFn: ClosePopupFn) => (
          // Normalise lng to [-180, 180] for the point query.
          <ClickedMapPopupContent lngLat={lngLat.wrap()} onClose={closeFn} />
        ),
      });
    },
    [map, oceanCurrentEnabled, heatmapEnabled, shouldHandleMapClick],
  );

  useEffect(() => {
    if (!map?.current) return;
    const { current } = map;

    current.on('click', handleMapClick);
    return () => {
      current.off('click', handleMapClick);
    };
  }, [map, handleMapClick]);
}
