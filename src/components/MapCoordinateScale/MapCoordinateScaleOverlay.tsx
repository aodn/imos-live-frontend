import { useMapCoordinateScale } from '@/hooks/map/useMapCoordinateScale';
import { cn } from '@/utils';
import { MapCoordinateScale } from './MapCoordinateScale';

type MapCoordinateScaleOverlayProps = {
  mapRef: React.RefObject<mapboxgl.Map | null>;
  className?: string;
};

export function MapCoordinateScaleOverlay({ mapRef, className }: MapCoordinateScaleOverlayProps) {
  const coordinateScale = useMapCoordinateScale(mapRef);
  return (
    <MapCoordinateScale {...coordinateScale} className={cn('pointer-events-none', className)} />
  );
}
