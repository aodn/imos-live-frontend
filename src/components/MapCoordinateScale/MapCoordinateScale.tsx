import { cn } from '@/utils';

export type MapCoordinateScaleProps = {
  lat: number | null;
  lng: number | null;
  scaleLabel: string;
  barWidthPx: number;
  className?: string;
};

const formatDegrees = (value: number | null) => (value === null ? '--' : `${value.toFixed(2)}°`);

export function MapCoordinateScale({
  lat,
  lng,
  scaleLabel,
  barWidthPx,
  className,
}: MapCoordinateScaleProps) {
  return (
    <div
      className={cn(
        'frosted-panel shadow-md w-40 rounded-lg text-xs text-ink tabular-nums select-none',
        className,
      )}
    >
      <div className="grid grid-cols-2 divide-x divide-ink/30 border-b border-ink/30 text-center">
        <span className="px-3 py-1.5">{formatDegrees(lat)}</span>
        <span className="px-3 py-1.5">{formatDegrees(lng)}</span>
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5">
        <span>{scaleLabel}</span>
        <span
          className="h-2 border-x-2 border-b-2 border-ink"
          style={{ width: barWidthPx }}
          aria-hidden
        />
      </div>
    </div>
  );
}
