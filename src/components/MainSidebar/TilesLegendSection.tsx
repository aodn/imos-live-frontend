import type { LegendArgs, TilesProduct } from '@/constants';
import { COLOR_OPTIONS, PRODUCTLEGENDS } from '@/constants';
import { setProductLegend, useMapUIStore } from '@/store';
import { useProductLegendInfo } from '@/hooks';
import { formatLegendLabel } from '@/helpers';
import { Dropdown } from '../Dropdown';
import { CategoryColorScaleBar, LinearColorScaleBar, LogColorScaleBar } from '../ColorScaleBar';

type LegendScaleBarProps = {
  legend: LegendArgs;
  colors: [number, number, number][];
  label?: string;
  showScale?: boolean;
  flagMeanings?: string[];
};

// Renders the scale bar matching the legend's scale type, shared by the card and palette dropdown
function LegendScaleBar({ legend, colors, label, showScale, flagMeanings }: LegendScaleBarProps) {
  if (legend.scale === 'log') {
    return (
      <LogColorScaleBar
        className="w-full"
        colors={colors}
        min={legend.range[0]}
        max={legend.range[1]}
        label={label}
        showScale={showScale}
      />
    );
  }
  if (legend.scale === 'linear') {
    return (
      <LinearColorScaleBar
        className="w-full"
        colors={colors}
        min={legend.range[0]}
        max={legend.range[1]}
        label={label}
        showScale={showScale}
        scales={legend.scales}
      />
    );
  }
  return (
    <CategoryColorScaleBar
      className="w-full"
      colors={colors}
      label={label}
      showScale={showScale}
      scales={flagMeanings}
    />
  );
}

export function TilesLegendSection({ product }: { product: TilesProduct }) {
  const productLegend = useMapUIStore(s => s.productLegends[product]);
  const colorKey = productLegend?.colorKey ?? 'RdBu_r';
  const isCategoryLegend = PRODUCTLEGENDS[product]?.scale === 'category';
  const colors = COLOR_OPTIONS[colorKey];
  const paletteOptionKeys = PRODUCTLEGENDS[product]?.colorKeyOptions ?? [];
  const { flagMeanings, unit } = useProductLegendInfo(product);

  return (
    <>
      {!isCategoryLegend && paletteOptionKeys.length > 1 && (
        <div className="col-span-12 flex gap-3">
          <Dropdown
            className="flex-1"
            size="sm"
            label="Color palette"
            options={paletteOptionKeys.map(key => ({ label: key, value: key }))}
            initialValue={colorKey}
            showSelectedCheck={false}
            renderOption={option => (
              <div className="grow flex items-center gap-3 text-left">
                <span className="w-32 shrink-0 text-sm font-medium">{option.label}</span>
                <div className="grow min-w-0">
                  {productLegend && (
                    <LegendScaleBar
                      legend={productLegend}
                      colors={COLOR_OPTIONS[option.value as keyof typeof COLOR_OPTIONS]}
                      showScale={false}
                    />
                  )}
                </div>
              </div>
            )}
            onChange={v => setProductLegend(product, { colorKey: v as keyof typeof COLOR_OPTIONS })}
            usePortal
          />
        </div>
      )}

      {productLegend && (
        <div className="col-span-12">
          <LegendScaleBar
            legend={productLegend}
            colors={colors}
            label={formatLegendLabel(productLegend.label, unit)}
            flagMeanings={flagMeanings}
          />
        </div>
      )}
    </>
  );
}
