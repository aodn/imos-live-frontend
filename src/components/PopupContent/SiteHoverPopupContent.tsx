import dayjs from 'dayjs';
import { useMapUIStore } from '@/store';
import { PRODUCT, SITE_LEGEND_ITEMS, TIMEZONE_LABELS, type SiteProduct } from '@/constants';
import { WaveBuoyIcon, type IconProps } from '@/components/Icons';

export type SiteHoverPopupContentProps = {
  site: string;
  date: string;
  product: SiteProduct;
};

// Icon per site product; typed so a new site product must add one
const SITE_ICONS: Record<SiteProduct, React.FC<IconProps>> = {
  [PRODUCT.WAVE_BUOYS]: WaveBuoyIcon,
  [PRODUCT.MOORING_TIMESERIES_REALTIME]: WaveBuoyIcon,
  [PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC]: WaveBuoyIcon,
};

function formatDate(date: string) {
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : date;
}

export function SiteHoverPopupContent({ site, date, product }: SiteHoverPopupContentProps) {
  const { label } = SITE_LEGEND_ITEMS[product];
  const Icon = SITE_ICONS[product];
  const timezone = useMapUIStore(s => s.timezone);

  return (
    <div
      className="w-56 md:w-72 frosted-panel text-ink rounded-2xl shadow-xl overflow-hidden"
      aria-label={`Current ${label.toLowerCase()} information`}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center bg-primary-soft/50 text-primary">
          <Icon color="ink" className="text-current" />
        </div>
        <div className="min-w-0">
          <h4 className="text-title-sm text-ink truncate">{site}</h4>
          <p className="text-sm text-ink-muted">{label}</p>
        </div>
      </div>
      <div className="flex justify-between items-center gap-3 px-4 py-3 border-t border-line">
        <span className="text-sm text-ink-muted">Updated</span>
        <span className="text-sm font-medium text-ink tabular-nums">
          {formatDate(date)}{' '}
          <span className="text-xs font-normal text-ink-subtle">{TIMEZONE_LABELS[timezone]}</span>
        </span>
      </div>
    </div>
  );
}
