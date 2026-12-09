import type { ReactNode } from 'react';
import { cn, formatLatLngToDirectional } from '@/utils';
import { CloseIcon, LoaderIcon, MapPinIcon } from '@/components/Icons';

export type SelectedPointRow = {
  key: string;
  label: string;
  // Second line under the label, e.g. "318° (SE)"
  detail?: string;
  // Coloured remark under the label, e.g. "Warmer than average"
  note?: string;
  value: string;
  unit?: string;
  icon: ReactNode;
};

export type SelectedPointPopupProps = {
  lat: number;
  lng: number;
  rows: SelectedPointRow[];
  isLoading?: boolean;
  onClose?: () => void;
  className?: string;
};

// "35.44S, 134.64E" -> "35.44°S, 134.64°E"
function formatCoords(lat: number, lng: number) {
  return formatLatLngToDirectional(lat, lng).replace(/(\d)([NSEW])/g, '$1°$2');
}

export function SelectedPointPopup({
  lat,
  lng,
  rows,
  isLoading = false,
  onClose,
  className,
}: SelectedPointPopupProps) {
  return (
    <div
      className={cn(
        'w-72 md:w-100 min-h-25 flex flex-col frosted-panel rounded-xl shadow-lg overflow-hidden',
        className,
      )}
      aria-label="Current value from coordinates"
    >
      <div className="flex items-center gap-3 py-3.5 pl-4 pr-2">
        <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center bg-primary-soft/50 text-primary">
          <MapPinIcon size="base" color="ink" className="text-current" />
        </div>
        <h4 className="flex-1 min-w-0 text-title-xs text-ink">{formatCoords(lat, lng)}</h4>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close popup"
            className="text-ink-muted rounded hover:bg-primary/10 hover:text-primary w-8 h-8 flex items-center justify-center cursor-pointer"
          >
            <CloseIcon size="base" color="ink-muted" />
          </button>
        )}
      </div>

      <div className="border-t border-line flex-1 flex flex-col">
        {isLoading ? (
          <div className="flex justify-center items-center flex-1 p-4">
            <LoaderIcon className="animate-spin" color="ink-muted" size="lg" />
          </div>
        ) : rows.length === 0 ? (
          <div className="flex justify-center items-center flex-1 p-4 text-ink-muted text-sm">
            No data at this location
          </div>
        ) : (
          rows.map(row => (
            <div
              key={row.key}
              className="mx-4 flex items-center gap-3 py-3.5 border-b border-line last:border-b-0"
              aria-label={`${row.label} details`}
            >
              <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center bg-primary-soft/50 text-primary">
                {row.icon}
              </div>
              <div className="flex-1 min-w-0 text-ink-muted">
                <p className="text-sm font-medium first-letter:uppercase">{row.label}</p>
                {row.detail && <p className="text-xs mt-0.5">{row.detail}</p>}
                {row.note && <p className="text-xs font-medium text-primary">{row.note}</p>}
              </div>
              <p className="shrink-0 text-right text-ink">
                <span className="text-title-xs">{row.value}</span>
                {row.unit && (
                  <span className="text-sm font-semibold text-ink-muted"> {row.unit}</span>
                )}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
