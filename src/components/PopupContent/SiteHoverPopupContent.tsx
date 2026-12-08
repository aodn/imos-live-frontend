import { useMapUIStore } from '@/store';
import { TIMEZONE_LABELS } from '@/constants';
import type { TIMEZONE } from '@/store';
import { utcToTimezoneString } from '@/utils';
import { WaveBuoyIcon } from '@/components/Icons';

export type SiteHoverPopupContentProps = {
  site: string;
  date: string;
  // Site type shown under the name (e.g. "Wave Buoy", "NRS Mooring")
  label?: string;
};

// Falls back to the raw value if the date can't be parsed
function formatDate(date: string, timezone: TIMEZONE) {
  try {
    return utcToTimezoneString(date, timezone, 'DD MMM YYYY');
  } catch {
    return date;
  }
}

export function SiteHoverPopupContent({ site, date, label = 'Buoy' }: SiteHoverPopupContentProps) {
  const timezone = useMapUIStore(s => s.timezone);

  return (
    <div
      className="w-56 md:w-72 frosted-panel text-ink rounded-2xl shadow-xl overflow-hidden"
      aria-label={`Current ${label.toLowerCase()} information`}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center bg-primary-soft/50 text-primary">
          <WaveBuoyIcon color="ink" className="text-current" />
        </div>
        <div className="min-w-0">
          <h4 className="text-title-xs text-ink truncate">{site}</h4>
          <p className="text-body text-ink-muted">{label}</p>
        </div>
      </div>
      <div className="flex justify-between items-center gap-3 px-4 py-3 border-t border-line">
        <span className="text-body text-ink-muted">Updated</span>
        <span className="text-caption text-ink">
          {formatDate(date, timezone)} {TIMEZONE_LABELS[timezone]}
        </span>
      </div>
    </div>
  );
}
