import { describe, expect, it } from 'vitest';
import type { ProductManifest } from '@/AtlasRenderingSystem';
import type { PointVariable } from '@/api/tiles';
import type { TilesProduct } from '@/constants';
import { PRODUCT } from '@/constants';
import { POINT_ROW_BUILDERS } from './pointRows';

function build(
  product: TilesProduct,
  variables: Record<string, PointVariable>,
  manifest?: Partial<ProductManifest>,
) {
  return POINT_ROW_BUILDERS[product]({
    product,
    label: 'label',
    variables,
    manifest: manifest as ProductManifest | undefined,
  });
}

describe('ocean current rows', () => {
  const product = PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT;

  it('derives speed, bearing and compass direction from u/v', () => {
    const [row] = build(product, {
      UCUR: { value: 3, units: 'm/s' },
      VCUR: { value: 4, units: 'm/s' },
    });
    expect(row).toMatchObject({
      key: product,
      value: '5.00',
      unit: 'm/s',
      detail: '53° (NE)',
      tone: 'primary',
    });
  });

  it('returns no row when a component is missing', () => {
    expect(build(product, { UCUR: { value: 3, units: 'm/s' } })).toEqual([]);
    expect(
      build(product, { UCUR: { value: null, units: 'm/s' }, VCUR: { value: 1, units: 'm/s' } }),
    ).toEqual([]);
  });
});

describe('anomaly rows (signed + toned)', () => {
  const product = PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC;
  const row = (value: number | null) => build(product, { ssta_mosaic: { value, units: 'degC' } });

  it('prefixes positive values with + and marks them danger', () => {
    expect(row(0.354)[0]).toMatchObject({ value: '+0.35', unit: 'degC', tone: 'danger' });
  });

  it('keeps the minus sign on negative values and marks them primary', () => {
    expect(row(-0.2)[0]).toMatchObject({ value: '-0.20', tone: 'primary' });
  });

  it('treats zero as unsigned primary', () => {
    expect(row(0)[0]).toMatchObject({ value: '0.00', tone: 'primary' });
  });

  it('skips null values', () => {
    expect(row(null)).toEqual([]);
  });

  it('applies the same rule to sea level anomaly', () => {
    const [r] = build(PRODUCT.GSLA_ANOMALY_SEA_LEVELS, { GSLA: { value: 0.1, units: 'm' } });
    expect(r).toMatchObject({ value: '+0.10', unit: 'm', tone: 'danger' });
  });
});

describe('plain sea surface temperature rows', () => {
  it('is never danger and has no sign prefix', () => {
    const [row] = build(PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC, {
      sst_mosaic: { value: 18.426, units: 'degC' },
    });
    expect(row).toMatchObject({ value: '18.43', unit: 'degC', tone: 'primary' });
  });

  it('omits the unit when the API returns an empty string', () => {
    const [row] = build(PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC, {
      sst_mosaic: { value: 20, units: '' },
    });
    expect(row.unit).toBeUndefined();
  });
});

describe('MHW category rows', () => {
  const product = PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC;
  const manifest = { flagValues: [0, 1, 2], flagMeanings: ['None', 'Moderate', 'Strong'] };
  const row = (value: number, m?: Partial<ProductManifest>) =>
    build(product, { mhw_category_mosaic: { value, units: '' } }, m)[0];

  it('looks up the category name from the manifest flags', () => {
    expect(row(1, manifest)).toMatchObject({ value: '1', note: 'Moderate', tone: 'danger' });
  });

  it('marks category 0 as primary', () => {
    expect(row(0, manifest)).toMatchObject({ value: '0', note: 'None', tone: 'primary' });
  });

  it('has no note when the manifest lacks the category or is missing', () => {
    expect(row(5, manifest).note).toBeUndefined();
    expect(row(1).note).toBeUndefined();
  });
});
