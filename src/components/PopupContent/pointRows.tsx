import type { ProductManifest } from '@/AtlasRenderingSystem';
import type { TilesProduct } from '@/constants';
import { PRODUCT } from '@/constants';
import type { PointVariable } from '@/api/tiles';
import { ArrowRightIcon, ThermometerIcon, WaveIcon } from '@/components/Icons';
import { roundToTwo, velocityToReadable } from '@/utils';
import type { SelectedPointRow } from './SelectedPointPopup';

type RowContext = {
  product: TilesProduct;
  label: string;
  variables: Record<string, PointVariable>;
  manifest?: ProductManifest;
};

type RowBuilder = (ctx: RowContext) => SelectedPointRow[];

const thermometer = <ThermometerIcon color="ink" className="text-current" />;
const wave = <WaveIcon color="ink" className="text-current" />;

// Positive values are danger, everything else primary
function toneOf(value: number) {
  return value > 0 ? 'danger' : 'primary';
}

// One row per variable; `signed` adds a "+" to positive values (anomalies)
function scalarRows(icon: SelectedPointRow['icon'], signed = false): RowBuilder {
  return ({ product, label, variables }) =>
    Object.entries(variables)
      .filter(([, v]) => v.value !== null)
      .map(([varKey, v]) => {
        const num = roundToTwo(v.value as number) ?? (v.value as number);
        return {
          key: `${product}:${varKey}`,
          label,
          value: signed && num > 0 ? `+${num.toFixed(2)}` : num.toFixed(2),
          unit: v.units || undefined,
          tone: toneOf(num),
          icon,
        };
      });
}

// The current returns u/v components; derive speed + compass direction client-side.
const currentRows: RowBuilder = ({ product, label, variables }) => {
  const u = variables.UCUR?.value;
  const v = variables.VCUR?.value;
  if (u == null || v == null) return [];
  const { speed, degree, direction } = velocityToReadable(u, v);
  return [
    {
      key: product,
      label,
      detail: `${Math.round(degree)}° (${direction})`,
      value: (roundToTwo(speed) ?? speed).toFixed(2),
      unit: 'm/s',
      tone: 'primary',
      // degree is a maths angle (anticlockwise from east)
      icon: (
        <ArrowRightIcon color="ink" className="text-current" style={{ rotate: `${-degree}deg` }} />
      ),
    },
  ];
};

// Category name comes from the manifest's CF flag_values / flag_meanings
const categoryRows: RowBuilder = ({ product, label, variables, manifest }) =>
  Object.entries(variables)
    .filter(([, v]) => v.value !== null)
    .map(([varKey, v]) => {
      const category = v.value as number;
      const idx = manifest?.flagValues?.indexOf(category) ?? -1;
      return {
        key: `${product}:${varKey}`,
        label,
        note: idx >= 0 ? manifest?.flagMeanings?.[idx] : undefined,
        value: String(category),
        tone: toneOf(category),
        icon: thermometer,
      };
    });

// Add an entry here for each new tiles product
export const POINT_ROW_BUILDERS: Record<TilesProduct, RowBuilder> = {
  [PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT]: currentRows,
  [PRODUCT.GSLA_ANOMALY_SEA_LEVELS]: scalarRows(wave, true),
  [PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC]: scalarRows(thermometer, true),
  [PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC]: scalarRows(thermometer),
  [PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC]: categoryRows,
};
