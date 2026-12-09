import type { BuoyItem, SiteDetailsFeature } from '@/types';
import { prioritizeKey } from '@/utils';
import {
  PRIMARY_COLOR,
  obseravtionVariants,
  preferredVariant,
  variantDescription,
} from '../config';
import type { ObservationData } from '../LatestObservation';

const VARIANT_COLORS: Partial<Record<string, string>> = {
  WSSH: PRIMARY_COLOR,
  WHTH: PRIMARY_COLOR,
  SSWMD: PRIMARY_COLOR,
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
