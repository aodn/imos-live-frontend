import { useRAFDFn } from '@/hooks/common/useRAFDFn';
import { getScaleBar } from '@/utils/getScaleBar';
import { useCallback, useEffect, useState } from 'react';

const MAX_BAR_WIDTH_PX = 70;
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const TILE_SIZE = 512;

type MapCoordinateScale = {
  lat: number | null;
  lng: number | null;
  scaleLabel: string;
  barWidthPx: number;
};

/** Tracks cursor lat/lng and the scale bar for the current zoom. */
export function useMapCoordinateScale(
  mapRef: React.RefObject<mapboxgl.Map | null>,
): MapCoordinateScale {
  const [map, setMap] = useState<mapboxgl.Map | null>(mapRef.current);
  const [cursor, setCursor] = useState<{ lat: number; lng: number } | null>(null);
  const [scale, setScale] = useState({ scaleLabel: '', barWidthPx: 0 });

  if (mapRef.current !== map) setMap(mapRef.current);

  // Skip updates when the displayed (2 dp) value is unchanged, to avoid needless renders.
  const updateCursor = useCallback(
    (next: { lat: number; lng: number } | null) =>
      setCursor(prev => {
        if (!next || !prev) return next;
        const same =
          prev.lat.toFixed(2) === next.lat.toFixed(2) &&
          prev.lng.toFixed(2) === next.lng.toFixed(2);
        return same ? prev : next;
      }),
    [],
  );
  const scheduleCursor = useRAFDFn(updateCursor);

  useEffect(() => {
    if (!map) return;

    const updateScale = () => {
      const { lat } = map.getCenter();
      const metersPerPixel =
        (EARTH_CIRCUMFERENCE_M * Math.cos((lat * Math.PI) / 180)) /
        (TILE_SIZE * Math.pow(2, map.getZoom()));
      const { label, widthPx: rawWidthPx } = getScaleBar(metersPerPixel, MAX_BAR_WIDTH_PX);
      // Whole pixels, so the equality check below skips sub-pixel changes.
      const widthPx = Math.round(rawWidthPx);
      setScale(prev =>
        prev.scaleLabel === label && prev.barWidthPx === widthPx
          ? prev
          : { scaleLabel: label, barWidthPx: widthPx },
      );
    };
    const onMouseMove = (e: mapboxgl.MapMouseEvent) =>
      scheduleCursor({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    // Same scheduler as mousemove, so a pending frame can't re-set the cursor after a clear.
    const onMouseOut = () => scheduleCursor(null);

    updateScale();
    map.on('move', updateScale);
    map.on('mousemove', onMouseMove);
    map.on('mouseout', onMouseOut);
    return () => {
      map.off('move', updateScale);
      map.off('mousemove', onMouseMove);
      map.off('mouseout', onMouseOut);
    };
  }, [map, scheduleCursor]);

  return { lat: cursor?.lat ?? null, lng: cursor?.lng ?? null, ...scale };
}
