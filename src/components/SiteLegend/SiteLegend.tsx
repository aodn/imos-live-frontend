import type { SiteProduct } from '@/constants';
import { PRODUCT, SITE_GROUP } from '@/constants';
import { THEME_COLORS } from '@/constants/theme';
import { useMapUIStore } from '@/store';
import { cn } from '@/utils';
import { useState } from 'react';
import { CollapseToggle } from '../DateSelectionBar/CollapseToggle';
import { TriangleIcon } from '../Icons';

type MarkerShape = 'circle' | 'triangle';

// Short legend labels and marker styles, matching the unclustered site layers in `layers.ts`.
const SITE_LEGEND_ITEMS: Record<SiteProduct, { label: string; color: string; shape: MarkerShape }> =
  {
    [PRODUCT.WAVE_BUOYS]: { label: 'Wave buoy', color: THEME_COLORS.dataWaveBuoy, shape: 'circle' },
    [PRODUCT.MOORING_TIMESERIES_REALTIME]: {
      label: 'NRS Mooring',
      color: THEME_COLORS.dataMooring,
      shape: 'circle',
    },
    [PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC]: {
      label: 'Estuarine Mooring',
      color: THEME_COLORS.dataEstuarineMooring,
      shape: 'triangle',
    },
  };

type SiteLegendProps = {
  className?: string;
  defaultCollapsed?: boolean;
};

// Marker key for the site products currently on the map. Hidden when none are enabled.
export function SiteLegend({ className, defaultCollapsed = false }: SiteLegendProps) {
  const productEnabled = useMapUIStore(s => s.productEnabled);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const enabledSites = SITE_GROUP.filter(product => productEnabled[product]);
  if (enabledSites.length === 0) return null;

  // Positioning goes on the wrapper: `.frosted` forces `position: relative`.
  return (
    <div className={cn('flex', className)}>
      <div
        className="flex items-stretch gap-1 p-1 frosted rounded-2xl w-fit"
        aria-label="Site legends"
      >
        <span className="flex items-center px-4 rounded-xl bg-surface-muted text-ink font-medium">
          Legends
        </span>

        {!collapsed && (
          <ul className="flex items-center gap-6 px-4 rounded-xl bg-white">
            {enabledSites.map(product => {
              const { label, color, shape } = SITE_LEGEND_ITEMS[product];
              return (
                <li key={product} className="flex items-center gap-2 text-ink whitespace-nowrap">
                  <LegendMarker shape={shape} color={color} />
                  {label}
                </li>
              );
            })}
          </ul>
        )}

        <CollapseToggle
          collapsed={collapsed}
          onToggle={() => setCollapsed(prev => !prev)}
          label="legends"
        />
      </div>
    </div>
  );
}

function LegendMarker({ shape, color }: { shape: MarkerShape; color: string }) {
  if (shape === 'triangle') {
    return (
      <TriangleIcon
        size="base"
        className="stroke-ink"
        strokeWidth={50}
        strokeLinejoin="round"
        style={{ color }}
        aria-hidden
      />
    );
  }
  return (
    <span
      className="size-4 rounded-full border-2 border-ink"
      style={{ backgroundColor: color }}
      aria-hidden
    />
  );
}
