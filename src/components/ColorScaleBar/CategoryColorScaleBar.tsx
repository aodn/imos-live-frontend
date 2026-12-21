import { COLOR_OPTIONS } from '@/constants';
import { PRODUCT, PRODUCTLEGENDS } from '@/constants';
import { cn, rgbToHex } from '@/utils';
import { useMemo } from 'react';

type CategoryColorScaleBarProps = {
  height?: number;
  className?: string;
  colors?: [number, number, number][];
  scales?: string[];
  label?: string;
  /** Show the tick labels under the bar. Default `true`. */
  showScale?: boolean;
};

export function CategoryColorScaleBar({
  height = 10,
  className,
  colors = COLOR_OPTIONS[PRODUCTLEGENDS[PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC].colorKey],
  scales,
  label,
  showScale = true,
}: CategoryColorScaleBarProps) {
  const segments = useMemo(
    () =>
      colors.map(([r, g, b], i) => ({
        color: rgbToHex(r, g, b),
        displayLabel: scales?.[i] ?? String(i),
      })),
    [colors, scales],
  );

  return (
    <div className={cn(className)}>
      <div className="w-full">
        <div className="w-full flex" style={{ height: `${height}px` }}>
          {segments.map(({ color }, i) => (
            <div key={`segment-${i}`} style={{ backgroundColor: color, flex: 1 }} />
          ))}
        </div>

        {showScale && (
          <div className="flex mt-1">
            {segments.map(({ displayLabel }, i) => (
              <div key={`label-${i}`} className="flex-1 flex justify-center">
                <span className="text-xs text-ink font-medium">{displayLabel}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {label && (
        <div className="mt-2 text-caption text-ink-muted text-center">
          <span>{label}</span>
        </div>
      )}
    </div>
  );
}
