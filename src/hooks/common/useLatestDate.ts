import { isSiteProduct, PRODUCT } from '@/constants';
import type { ProductType } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import {
  metaDataManifestQueryOptions,
  pickDateByTimezone,
  siteLatestDateQueryOptions,
} from '@/api';
import { setJumpToDate, useMapUIStore } from '@/store';

export function useLatestDate(product: ProductType) {
  const siteProduct = isSiteProduct(product) ? product : null;
  const timezone = useMapUIStore(s => s.timezone);

  const { data: tilesDate, isLoading: isTilesLoading } = useQuery({
    ...metaDataManifestQueryOptions(),
    select: ({ products }) => {
      const end = products.find(p => p.id === product)?.full_date_range.end;
      return end && pickDateByTimezone(end, timezone);
    },
    enabled: !siteProduct,
  });
  // Site products expose their own latest-time endpoint, cached with the drawer charts.
  // The fallback product is never fetched: the query is disabled without a site product.
  const { data: siteDate, isLoading: isSiteLoading } = useQuery({
    ...siteLatestDateQueryOptions(siteProduct ?? PRODUCT.WAVE_BUOYS, timezone),
    enabled: !!siteProduct,
  });

  const date = siteProduct ? siteDate : tilesDate;
  const isLoading = siteProduct ? isSiteLoading : isTilesLoading;

  const jumpToLatest = () => {
    if (date) setJumpToDate(date);
  };

  return { date, isLoading, jumpToLatest, timezone };
}
