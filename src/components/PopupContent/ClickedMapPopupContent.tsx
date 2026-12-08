import { useMapUIStore } from '@/store';
import { useShallow } from 'zustand/shallow';
import type { LngLat } from 'mapbox-gl';
import type { ClosePopupFn } from '@/helpers';
import type { ProductType, TilesProduct } from '@/constants';
import { isSiteProduct, PRODUCTLEGENDS } from '@/constants';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
  getPointData,
  metaDataManifestQueryOptions,
  pickDateByTimezone,
  productManifestQueryOptions,
} from '@/api/tiles';
import { SelectedPointPopup } from './SelectedPointPopup';
import { POINT_ROW_BUILDERS } from './pointRows';
import { isPointInBounds, roundToTwo } from '@/utils';

export type ClickedMapPopupContentProps = {
  onClose?: ClosePopupFn;
  lngLat: LngLat;
};

export function ClickedMapPopupContent({ onClose, lngLat }: ClickedMapPopupContentProps) {
  const enabledProducts = useMapUIStore(
    useShallow(s => {
      const products = s.productEnabled;
      return Object.keys(products)
        .filter(p => products[p as keyof typeof products] === true)
        .filter(p => !isSiteProduct(p as ProductType)) as TilesProduct[];
    }),
  );
  const date = useMapUIStore(s => s.date);
  const timezone = useMapUIStore(s => s.timezone);

  const { lat, lng } = {
    lat: roundToTwo(lngLat?.lat),
    lng: roundToTwo(lngLat?.lng),
  };
  const hasCoords = lat != null && lng != null;

  const { data: metaData, isLoading: isMetaDataLoading } = useQuery(metaDataManifestQueryOptions());
  const requestDates = enabledProducts.map(product => {
    const p = metaData?.products.find(p => p.id === product);
    const matched = p?.available_dates.find(d => pickDateByTimezone(d, timezone) === date);
    return matched?.date;
  });

  // Each product's manifest carries its data bounds. Fetch them first so we can
  // skip the per-point fetch for any product whose bounds don't cover the click.
  const manifestResults = useQueries({
    queries: enabledProducts.map((product, i) => ({
      ...productManifestQueryOptions(product, requestDates[i] ?? ''),
      enabled: !!requestDates[i],
    })),
  });

  // A product is in-bounds only once its manifest has loaded; until then we hold
  // off on the point fetch rather than guessing.
  const inBounds = enabledProducts.map((_, i) => {
    const bounds = manifestResults[i].data?.bounds;
    return bounds != null && hasCoords && isPointInBounds(bounds, lng as number, lat as number);
  });

  const results = useQueries({
    queries: enabledProducts.map((product, i) => ({
      queryKey: [product, 'getPointData', requestDates[i], lng, lat],
      queryFn: () =>
        getPointData({
          product,
          date: requestDates[i]!,
          lon: lng as number,
          lat: lat as number,
        }),
      enabled: !!requestDates[i] && hasCoords && inBounds[i],
    })),
  });

  const isLoading =
    isMetaDataLoading || manifestResults.some(r => r.isLoading) || results.some(r => r.isLoading);

  // Flatten each product's point response into display rows.
  const rows = enabledProducts.flatMap((product, i) => {
    const variables = results[i].data?.variables;
    if (!variables) return [];
    return POINT_ROW_BUILDERS[product]({
      product,
      label: PRODUCTLEGENDS[product]?.label ?? product,
      variables,
      manifest: manifestResults[i].data,
    });
  });

  return (
    <SelectedPointPopup
      lat={lat as number}
      lng={lng as number}
      rows={rows}
      isLoading={isLoading}
      onClose={onClose}
    />
  );
}
