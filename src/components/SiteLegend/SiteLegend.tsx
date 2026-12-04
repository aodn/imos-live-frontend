import { SITE_GROUP, SITE_LEGEND_ITEMS, type SiteMarkerShape } from '@/constants';
import { THEME_COLORS } from '@/constants/theme';
import { useMapUIStore } from '@/store';
import { cn } from '@/utils';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../Button';
import { TriangleIcon } from '../Icons';
import { Tooltip } from '../Tooltip';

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

  // One grey marker per shape in use, since the no-data grey is shared by all site products
  const noDataShapes = [...new Set(enabledSites.map(product => SITE_LEGEND_ITEMS[product].shape))];

  // Collapsed: only the toggle is left, hanging from the top edge at the same horizontal position.
  return (
    <div
      className={cn(
        'flex items-center gap-4 w-fit pl-4 pr-1.5 rounded-xl',
        className,
        collapsed ? 'top-0 items-start pointer-events-none' : 'py-1.5 bg-white shadow-md',
      )}
      aria-label="Site legends"
    >
      {/* Hidden (not removed) when collapsed, to keep its width */}
      <ul className={cn('flex items-center gap-4 text-sm text-ink', { invisible: collapsed })}>
        {enabledSites.map(product => {
          const { label, color, shape } = SITE_LEGEND_ITEMS[product];
          return (
            <li key={product} className="flex items-center gap-1.5 whitespace-nowrap">
              <LegendMarker shape={shape} color={color} />
              {label}
            </li>
          );
        })}
        <li className="pl-4 border-l border-line">
          <Tooltip
            content="No recent data for the selected date"
            align="end"
            className="items-center gap-1.5 whitespace-nowrap"
          >
            {noDataShapes.map(shape => (
              <LegendMarker key={shape} shape={shape} color={THEME_COLORS.dataSiteNoData} />
            ))}
            No recent data
          </Tooltip>
        </li>
      </ul>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setCollapsed(prev => !prev)}
        aria-label={collapsed ? 'Expand legends' : 'Shrink legends'}
        aria-expanded={!collapsed}
        className={cn(
          'w-8 h-6 pointer-events-auto rounded-full hover:bg-surface-muted',
          collapsed && 'h-5 rounded-t-none rounded-b-lg bg-white shadow-md hover:bg-white',
        )}
      >
        {collapsed ? (
          <ChevronDown className="size-4 text-ink" />
        ) : (
          <ChevronUp className="size-4 text-ink" />
        )}
      </Button>
    </div>
  );
}

function LegendMarker({ shape, color }: { shape: SiteMarkerShape; color: string }) {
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
      className="size-4 rounded-full border-[1.5px] border-ink"
      style={{ backgroundColor: color }}
      aria-hidden
    />
  );
}
