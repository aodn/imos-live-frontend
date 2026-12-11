import { Button } from '@/components/Button';
import { CloseIcon, MapPinIcon } from '@/components/Icons';
import { useMapUIStore } from '@/store';
import { cn, formatLatLngToDirectional } from '@/utils';
import type { ReactNode } from 'react';
import { formatReadingTime, isLiveReading } from '../utils/siteReading';

type SiteChartHeaderProps = {
  site: string;
  lat: number;
  lng: number;
  // Timestamp (ms) of the newest reading; hides the status pill when unknown.
  lastReading?: number;
  // Controls on the right, e.g. instrument and variable selectors.
  actions?: ReactNode;
  onClose?: () => void;
  className?: string;
};

function StatusPill({ lastReading }: { lastReading: number }) {
  const timezone = useMapUIStore(s => s.timezone);
  const live = isLiveReading(lastReading);
  return (
    <span
      data-testid="site-chart-status"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        live ? 'bg-success/10 text-success' : 'bg-surface-muted text-ink-muted',
      )}
    >
      <span className={cn('size-1.5 rounded-full', live ? 'bg-success' : 'bg-ink-subtle')} />
      {live ? 'Live · last reading' : 'Last reading'} {formatReadingTime(lastReading, timezone)}
    </span>
  );
}

export function SiteChartHeader({
  site,
  lat,
  lng,
  lastReading,
  actions,
  onClose,
  className,
}: SiteChartHeaderProps) {
  return (
    <header
      className={cn(
        'relative flex flex-wrap items-center justify-between gap-3 pt-1 md:pb-2',
        className,
      )}
    >
      <div
        className={cn(
          'flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5',
          onClose && 'max-md:pr-10',
        )}
      >
        <h2 data-testid="site-chart-title" className="truncate text-2xl font-bold text-ink">
          {site}
        </h2>
        <p className="flex items-center gap-1 text-xs font-semibold text-ink">
          <MapPinIcon size="sm" className="text-current" aria-hidden />
          {formatLatLngToDirectional(lat, lng)}
        </p>
        {lastReading !== undefined && <StatusPill lastReading={lastReading} />}
      </div>
      {(actions || onClose) && (
        <div className="flex items-center gap-2">
          {actions}
          {onClose && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="close drawer"
              onClick={onClose}
              className="size-8 max-md:absolute max-md:right-0 max-md:top-0"
            >
              <CloseIcon className="text-current" size="xl" />
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
