import type { ParticleConfig } from '@/AtlasRenderingSystem';
import {
  INITIAL_DATE,
  INITIAL_DISTANCE_MEASUREMENT_ENABLED,
  INITIAL_STYLE,
  INITIAL_WORLD_BOUNDARIES_ENABLED,
  INITIAL_ISOBATHS_ENABLED,
  INITIAL_PARTICLE_CONFIG,
  PRODUCTLEGENDS,
  INITIAL_PRODUCT_ENABLED,
  INITIAL_PRODUCT_ERROR,
  INITIAL_PRODUCT_LOADING,
  SCALAR_TILES_GROUP,
} from '@/constants';
import type { LegendArgs, ProductType, TilesProduct } from '@/constants';
import type { StyleTitle } from '@/styles';
import { isNaiveDateString } from '@/utils';
import { type LngLat } from 'mapbox-gl';
import type { FeatureCollection, GeoJsonProperties, Geometry } from 'geojson';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storageOptions } from './urlSync';
import { INITIAL_TIMEZONE } from '@/constants/mapConfig';

type ProductError = Record<ProductType, boolean>;
type ProductLoading = Record<ProductType, boolean>;
type ProductLegend = Record<TilesProduct, LegendArgs>;

export type ProductEnabled = Record<ProductType, boolean>;

export type JumpToDate = {
  date: string;
  trigger: number;
};

export type TIMEZONE = 'UTC' | 'LOCAL';

const EMPTY_MEASURE_GEOJSON: FeatureCollection<Geometry, GeoJsonProperties> = {
  type: 'FeatureCollection',
  features: [],
};

export type MapUIState = {
  timezone: TIMEZONE;
  // null = default view (fitted to Australia), not stored in the URL
  center: LngLat | null;
  zoom: number | null;
  style: StyleTitle;
  particleConfig: ParticleConfig;
  distanceMeasurementEnabled: boolean;
  measurePointsGeojson: FeatureCollection<Geometry, GeoJsonProperties>;
  measureDistance: string;
  worldBoundariesEnabled: boolean;
  isobathsEnabled: boolean;
  date: string;
  productEnabled: ProductEnabled;
  productError: ProductError;
  productLoading: ProductLoading;
  productLegends: ProductLegend;
  jumpToDate: JumpToDate | null;
  setTimezone: (timezone: TIMEZONE) => void;
  setCenter: (center: LngLat | null) => void;
  setZoom: (zoom: number | null) => void;
  setStyle: (style: StyleTitle) => void;
  setParticleConfig: (config: Partial<ParticleConfig>) => void;
  setDistanceMeasurementEnabled: (v: boolean) => void;
  setMeasurePointsGeojson: (v: FeatureCollection<Geometry, GeoJsonProperties>) => void;
  setMeasureDistance: (v: string) => void;
  clearMeasurements: () => void;
  setWorldBoundariesEnabled: (v: boolean) => void;
  setIsobathsEnabled: (v: boolean) => void;
  setDate: (d: string) => void;
  setProductErrorByProduct: (product: ProductType, error: boolean) => void;
  setProductLoadingByProduct: (product: ProductType, loading: boolean) => void;
  setProductEnabledByProduct: (product: ProductType, enabled: boolean) => void;
  setProductLegend: (product: TilesProduct, legend: Partial<LegendArgs>) => void;
  setJumpToDate: (date: string) => void;
  clearJumpToDate: () => void;
};

export const useMapUIStore = create(
  persist<MapUIState>(
    set => ({
      timezone: INITIAL_TIMEZONE,
      center: null,
      zoom: null,
      style: INITIAL_STYLE,
      particleConfig: INITIAL_PARTICLE_CONFIG,
      distanceMeasurementEnabled: INITIAL_DISTANCE_MEASUREMENT_ENABLED,
      measurePointsGeojson: EMPTY_MEASURE_GEOJSON,
      measureDistance: '',
      worldBoundariesEnabled: INITIAL_WORLD_BOUNDARIES_ENABLED,
      isobathsEnabled: INITIAL_ISOBATHS_ENABLED,
      date: INITIAL_DATE,
      productEnabled: INITIAL_PRODUCT_ENABLED,
      productError: INITIAL_PRODUCT_ERROR,
      productLoading: INITIAL_PRODUCT_LOADING,
      productLegends: Object.fromEntries(
        Object.entries(PRODUCTLEGENDS).map(([k, v]) => [k, { ...v }]),
      ) as Record<TilesProduct, LegendArgs>,
      jumpToDate: null,
      setTimezone: timezone => set({ timezone }),
      setCenter: center => set({ center }),
      setZoom: zoom => set({ zoom }),
      setStyle: style => set({ style }),
      setParticleConfig: customizableParticleConfig =>
        set(prev => ({
          particleConfig: { ...prev.particleConfig, ...customizableParticleConfig },
        })),
      setDistanceMeasurementEnabled: distanceMeasurementEnabled =>
        set({ distanceMeasurementEnabled }),
      setMeasurePointsGeojson: measurePointsGeojson => set({ measurePointsGeojson }),
      setMeasureDistance: measureDistance => set({ measureDistance }),
      clearMeasurements: () =>
        set({ measurePointsGeojson: EMPTY_MEASURE_GEOJSON, measureDistance: '' }),
      setWorldBoundariesEnabled: worldBoundariesEnabled => set({ worldBoundariesEnabled }),
      setIsobathsEnabled: isobathsEnabled => set({ isobathsEnabled }),
      setDate: date => {
        assertNaiveDateString(date, 'setDate');
        set({ date });
      },
      setProductEnabledByProduct: (product, enabled) => {
        set(prev => {
          const next = { ...prev.productEnabled };
          if ((SCALAR_TILES_GROUP as readonly ProductType[]).includes(product)) {
            for (const p of SCALAR_TILES_GROUP) next[p] = p === product && enabled;
          } else {
            next[product] = enabled;
          }
          return { productEnabled: next };
        });
      },
      setProductErrorByProduct: (product, error) => {
        set(prev => ({
          productError: {
            ...prev.productError,
            [product]: error,
          },
        }));
      },
      setProductLoadingByProduct: (product, loading) => {
        set(prev => ({
          productLoading: {
            ...prev.productLoading,
            [product]: loading,
          },
        }));
      },
      setProductLegend: (product, legend) =>
        set(prev => ({
          productLegends: {
            ...prev.productLegends,
            [product]: { ...prev.productLegends[product], ...legend },
          },
        })),
      setJumpToDate: date => {
        assertNaiveDateString(date, 'setJumpToDate');
        set({ jumpToDate: { date, trigger: Date.now() } });
      },
      clearJumpToDate: () => set({ jumpToDate: null }),
    }),
    storageOptions,
  ),
);

//utils
export const {
  setTimezone,
  setCenter,
  setDate,
  setDistanceMeasurementEnabled,
  setMeasurePointsGeojson,
  setMeasureDistance,
  clearMeasurements,
  setParticleConfig,
  setStyle,
  setWorldBoundariesEnabled,
  setIsobathsEnabled,
  setZoom,
  setProductErrorByProduct,
  setProductLoadingByProduct,
  setProductEnabledByProduct,
  setProductLegend,
  setJumpToDate,
  clearJumpToDate,
} = useMapUIStore.getState();

export function getProductLegend(product: TilesProduct): LegendArgs {
  return useMapUIStore.getState().productLegends[product];
}

function assertNaiveDateString(date: string, source: string): void {
  if (!isNaiveDateString(date)) {
    throw new Error(`${source}: "${date}" is not a naive "YYYY-MM-DD" date string.`);
  }
}
