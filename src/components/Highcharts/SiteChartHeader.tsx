import { useMapUIStore } from '@/store';
import { cn, formatLatLngToDirectional } from '@/utils';
import type { ReactNode } from 'react';
import { formatReadingTime, isLiveReading } from './utils/siteReading';

type SiteChartHeaderProps = {
  site: string;
  lat: number;
  lng: number;
  // Timestamp (ms) of the newest reading; hides the status pill when unknown.
  lastReading?: number;
  // Controls on the right, e.g. instrument and variable selectors.
  actions?: ReactNode;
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
  className,
}: SiteChartHeaderProps) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        {lastReading !== undefined && <StatusPill lastReading={lastReading} />}
        <h2 data-testid="site-chart-title" className="truncate text-2xl font-bold text-ink">
          {site}
        </h2>
        <p className="text-xs text-ink-muted">{formatLatLngToDirectional(lat, lng)}</p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
