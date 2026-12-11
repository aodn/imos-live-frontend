import type { BuoyItem, SiteDetailsFeature } from '@/types';
import { prioritizeKey } from '@/utils';
import { THEME_COLORS } from '@/constants/theme';
import { obseravtionVariants, preferredVariant, variantDescription } from './waveBuoyConfig';
import type { ObservationData } from '../siteChart/LatestObservation';

const VARIANT_COLORS: Partial<Record<string, string>> = {
  WSSH: THEME_COLORS.primary,
  WHTH: THEME_COLORS.primary,
  SSWMD: THEME_COLORS.primary,
};

export function buildObservationData(feature: SiteDetailsFeature<BuoyItem>): ObservationData {
  const { properties } = feature;

  const fields = obseravtionVariants
    .filter(key => (properties[key] ?? []).length > 0)
    // Drop a variant when its preferred counterpart is also present (e.g. hide WHTH when WSSH exists).
    .filter((key, _index, keys) => {
      const preferred = preferredVariant[key];
      return !preferred || !keys.includes(preferred);
    })
    .map(key => {
      const lastData = (properties[key] ?? []).at(-1);
      const [timeStamp, value] = Array.isArray(lastData) ? lastData : [undefined, undefined];
      return {
        timeStamp,
        label: variantDescription[key].long_name,
        value: typeof value === 'number' ? value.toFixed(2) : value,
        unit: variantDescription[key].units,
        color: VARIANT_COLORS[key],
      };
    });

  return prioritizeKey(fields, 'label', variantDescription.WSSH.long_name);
}
