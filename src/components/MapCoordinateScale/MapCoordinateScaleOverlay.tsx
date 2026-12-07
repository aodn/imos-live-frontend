import { useMapCoordinateScale } from '@/hooks/map/useMapCoordinateScale';
import { cn } from '@/utils';
import { MapCoordinateScale } from './MapCoordinateScale';

type MapCoordinateScaleOverlayProps = {
  mapRef: React.RefObject<mapboxgl.Map | null>;
  className?: string;
};

// Owns the high-frequency cursor/scale state so MapComponent doesn't re-render on map moves.
// Ignores pointer events so it never blocks clicks on map features beneath it.
export function MapCoordinateScaleOverlay({ mapRef, className }: MapCoordinateScaleOverlayProps) {
  const coordinateScale = useMapCoordinateScale(mapRef);
  return (
    <MapCoordinateScale {...coordinateScale} className={cn('pointer-events-none', className)} />
  );
}
