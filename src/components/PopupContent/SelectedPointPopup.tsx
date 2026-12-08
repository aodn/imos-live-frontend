import type { ReactNode } from 'react';
import { cn, formatLatLngToDirectional } from '@/utils';
import { CloseIcon, LoaderIcon, MapPinIcon } from '@/components/Icons';

export type PopupTone = 'primary' | 'danger';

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
  tone: PopupTone;
};

export type SelectedPointPopupProps = {
  lat: number;
  lng: number;
  rows: SelectedPointRow[];
  isLoading?: boolean;
  onClose?: () => void;
  className?: string;
};

const TILE_STYLES: Record<PopupTone, string> = {
  primary: 'bg-primary-soft/50 text-primary',
  danger: 'bg-danger-soft text-danger',
};

const VALUE_STYLES: Record<PopupTone, string> = {
  primary: 'text-primary',
  danger: 'text-danger',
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
        'w-64 md:w-96 min-h-25 flex flex-col frosted-panel rounded-2xl shadow-xl overflow-hidden',
        className,
      )}
      aria-label="Current value from coordinates"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <MapPinIcon size="base" color="ink-muted" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium tracking-wider uppercase text-ink-muted">
            Selected point
          </p>
          <h4 className="text-title-sm text-ink">{formatCoords(lat, lng)}</h4>
        </div>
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
              className="flex items-center gap-3 px-4 py-3 border-b border-line last:border-b-0"
              aria-label={`${row.label} details`}
            >
              <div
                className={cn(
                  'w-10 h-10 shrink-0 rounded-lg flex items-center justify-center',
                  TILE_STYLES[row.tone],
                )}
              >
                {row.icon}
              </div>
              <div className="flex-1 min-w-0 text-sm text-ink-muted">
                <p className="first-letter:uppercase">{row.label}</p>
                {row.detail && <p>{row.detail}</p>}
                {row.note && (
                  <p className={cn('text-xs font-medium', VALUE_STYLES[row.tone])}>{row.note}</p>
                )}
              </div>
              <p className={cn('shrink-0 text-right', VALUE_STYLES[row.tone])}>
                <span className="text-title-sm">{row.value}</span>
                {row.unit && <span className="text-sm font-medium"> {row.unit}</span>}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
