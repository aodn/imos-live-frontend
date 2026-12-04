import type { ColorOptionKey } from './colors';
import { CATEGORY_PRODUCT_COLOR_OPTIONS } from './colors';
import { PRODUCT, type SiteProduct, type TilesProduct, MAX_VECTOR_SPEED } from './products';
import { THEME_COLORS } from './theme';

const ALL_CATEGORY_COLOR_KEYS = Object.keys(CATEGORY_PRODUCT_COLOR_OPTIONS) as ColorOptionKey[];

type BaseLegendArgs = {
  /** Quantity name only — the unit is appended from the product manifest (`formatLegendLabel`). */
  label: string;
  numStops?: number;
  colorKey: ColorOptionKey;
  colorKeyOptions: ColorOptionKey[];
  threshold?: number;
};

// Continuous legends own their colour-ramp range and tick values.
type ContinuousLegendArgs = BaseLegendArgs & {
  scale: 'log' | 'linear';
  range: [number, number];
  scales?: number[];
};

// Categorical legends carry neither: the value range, flag values and labels
// all come from the product manifest's CF `flag_values` / `flag_meanings`.
type CategoryLegendArgs = BaseLegendArgs & {
  scale: 'category';
  range?: never;
  scales?: never;
};

export type LegendArgs = ContinuousLegendArgs | CategoryLegendArgs;

export const PRODUCTLEGENDS = {
  [PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT]: {
    label: 'ocean current speed',
    colorKey: 'Ocean to Terrain' as ColorOptionKey,
    colorKeyOptions: [
      'Ocean to Terrain',
      'Cmocean Thermal',
      'RdBu_r',
      'Classic Rainbow',
    ] as ColorOptionKey[],
    range: [0.01, MAX_VECTOR_SPEED],
    scale: 'log',
  },
  [PRODUCT.GSLA_ANOMALY_SEA_LEVELS]: {
    scales: [-1.2, -0.6, 0, 0.6, 1.2],
    label: 'sea level anomaly',
    range: [-1.2, 1.2],
    colorKey: 'X Rainbow' as ColorOptionKey,
    colorKeyOptions: ['X Rainbow'] as ColorOptionKey[],
    scale: 'linear',
  },
  [PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC]: {
    scales: [-4, -2, 0, 2, 4],
    label: 'sea surface temperature anomaly',
    range: [-4, 4],
    colorKey: 'RdBu_r' as ColorOptionKey,
    colorKeyOptions: ['RdBu_r'] as ColorOptionKey[],
    scale: 'linear',
  },
  [PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC]: {
    scales: [5, 15, 25, 35],
    label: 'sea surface temperature',
    range: [5, 35],
    colorKey: 'Classic Rainbow' as ColorOptionKey,
    colorKeyOptions: ['Cmocean Thermal', 'Classic Rainbow'] as ColorOptionKey[],
    scale: 'linear',
  },
  [PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC]: {
    label: 'MHW Category mosaic',
    colorKey: 'MHW_CATEGORY_LEGEND_COLORS' as ColorOptionKey,
    colorKeyOptions: ALL_CATEGORY_COLOR_KEYS,
    scale: 'category',
  },
} as const satisfies Record<TilesProduct, LegendArgs>;

export type SiteMarkerShape = 'circle' | 'triangle';

// Site marker label, color and shape. The label is shared by the site legend and the hover popup.
export const SITE_LEGEND_ITEMS: Record<
  SiteProduct,
  { label: string; color: string; shape: SiteMarkerShape }
> = {
  [PRODUCT.WAVE_BUOYS]: { label: 'Wave Buoy', color: THEME_COLORS.dataWaveBuoy, shape: 'circle' },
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
