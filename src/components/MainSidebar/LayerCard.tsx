import type { ProductType, TilesProduct } from '@/constants';
import {
  COLOR_OPTIONS,
  isSiteProduct,
  PRODUCT,
  PRODUCTLEGENDS,
  TIMEZONE_LABELS,
} from '@/constants';
import { cn, naiveToDateOnly } from '@/utils';
import type { ReactNode } from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import {
  metaDataManifestQueryOptions,
  pickDateByTimezone,
  siteLatestDateQueryOptions,
} from '@/api';
import { setJumpToDate, setProductLegend, useMapUIStore } from '@/store';
import { Button } from '../Button';
import type { TriggerArgs } from '../Collapsible';
import { CollapsibleComponent } from '../Collapsible';
import { Dropdown } from '../Dropdown';
import { AddCircleIcon, ArrowIcon, MinusCircleIcon, VectorIcon } from '../Icons';
import { Image } from '../Image';
import { Tooltip } from '../Tooltip';
import { useProductLabels } from '@/hooks';
import { formatLegendLabel } from '@/helpers';
import { CategoryColorScaleBar, LinearColorScaleBar, LogColorScaleBar } from '../ColorScaleBar';
import type { LayersDataset } from './MainSidebarContent';

export type LayerCardProps = LayersDataset & {
  portalLink?: string;
};

export function LayerCard({
  image,
  title,
  description,
  addToMap,
  visible,
  isError,
  icon,
  product,
  portalLink,
}: LayerCardProps) {
  const handleClick = () => {
    if (addToMap) addToMap(product, !visible);
    // Fire-and-forget prefetch of the matching drawer chart chunk.
    if (product === PRODUCT.WAVE_BUOYS) {
      void import('../Highcharts/WaveBuoyChart');
    } else if (isSiteProduct(product)) {
      void import('../Highcharts/MooringChart');
    }
  };

  return (
    <CollapsibleComponent
      wrapperClassName="md:rounded-xl md:shadow-md bg-white md:border border-b border-line md:p-4 pb-4"
      defaultOpen
      isWidthFixed
      overlayEnabled={isError}
      trigger={(args: TriggerArgs) => (
        <CardTrigger {...args} icon={icon} title={title} isError={isError} />
      )}
    >
      <div className="grid grid-cols-12  gap-4 md:gap-x-6  overflow-hidden">
        <div className="col-span-12 md:col-span-8">
          <div>
            <p className="text-body text-ink-muted line-clamp-5" title={description}>
              {description}
            </p>
          </div>
        </div>

        <div className="col-span-5 md:col-span-4 min-w-30 rounded-md overflow-hidden">
          <Image alt={image.alt} src={image.src} fill imageClassName="object-cover" />
        </div>

        <div className="col-span-7 md:col-span-12 flex flex-col md:flex-row gap-y-2 items-start md:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-2">
            <Button
              onClick={handleClick}
              variant="secondary"
              isActive={visible}
              className={cn('text-btn-mobile md:text-btn', {
                'relative z-10': isError && visible,
              })}
            >
              {visible ? 'Remove from map' : 'Add to map'}
              {/* text-current keeps the icon legible on hover */}
              {visible ? (
                <MinusCircleIcon className="text-current" />
              ) : (
                <AddCircleIcon className="text-current" />
              )}
            </Button>

            <LatestDateButton product={product} />
          </div>

          <Button variant="secondary" asChild className="text-btn-mobile md:text-btn relative z-10">
            <a href={portalLink} target="_blank" rel="noopener noreferrer">
              More details
              <VectorIcon size="xs" className="text-current" />
            </a>
          </Button>
        </div>

        {!isSiteProduct(product) && <TilesLegendSection product={product as TilesProduct} />}
      </div>
    </CollapsibleComponent>
  );
}

function useLatestDate(product: ProductType) {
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

function LatestDateButton({ product }: { product: ProductType }) {
  const { date, isLoading, jumpToLatest, timezone } = useLatestDate(product);
  const selectedDate = useMapUIStore(s => s.date);
  // The store keeps day granularity only
  const isLatestSelected = !!date && naiveToDateOnly(date) === naiveToDateOnly(selectedDate);
  // date is already in the selected timezone
  const tooltip = date && `${dayjs(date).format('D MMM YYYY')} (${TIMEZONE_LABELS[timezone]})`;
  return (
    // side="top": the card's overflow-hidden would clip a tooltip below the last row
    <Tooltip content={tooltip} side="top" align="start" disabled={!date} className="relative z-10">
      <Button
        variant="secondary"
        isActive={isLatestSelected}
        onClick={jumpToLatest}
        disabled={isLoading || !date}
        className="text-btn-mobile md:text-btn w-fit"
      >
        Latest date
      </Button>
    </Tooltip>
  );
}

function TilesLegendSection({ product }: { product: TilesProduct }) {
  const productLegend = useMapUIStore(s => s.productLegends[product]);
  const colorKey = productLegend?.colorKey ?? 'RdBu_r';
  const isCategoryLegend = PRODUCTLEGENDS[product]?.scale === 'category';
  const colors = COLOR_OPTIONS[colorKey];
  const paletteOptionKeys = PRODUCTLEGENDS[product]?.colorKeyOptions ?? [];
  const { flagMeanings, unit } = useProductLabels(product);

  return (
    <>
      {!isCategoryLegend && (
        <div className="col-span-12 flex gap-3">
          <Dropdown
            className="flex-1"
            size="sm"
            label="Color palette"
            disabled={paletteOptionKeys.length <= 1}
            options={paletteOptionKeys.map(key => ({
              label: key,
              value: key,
            }))}
            initialValue={colorKey}
            onChange={v => setProductLegend(product, { colorKey: v as keyof typeof COLOR_OPTIONS })}
            usePortal
          />
        </div>
      )}

      {productLegend && (
        <div className="col-span-12">
          {productLegend.scale === 'log' && (
            <LogColorScaleBar
              className="w-full"
              colors={colors}
              min={productLegend.range[0]}
              max={productLegend.range[1]}
              label={formatLegendLabel(productLegend.label, unit)}
            />
          )}
          {productLegend.scale === 'linear' && (
            <LinearColorScaleBar
              className="w-full"
              colors={colors}
              min={productLegend.range[0]}
              max={productLegend.range[1]}
              label={formatLegendLabel(productLegend.label, unit)}
              scales={productLegend.scales}
            />
          )}
          {productLegend.scale === 'category' && (
            <CategoryColorScaleBar
              className="w-full"
              colors={colors}
              label={formatLegendLabel(productLegend.label, unit)}
              scales={flagMeanings}
            />
          )}
        </div>
      )}
    </>
  );
}

function CardTrigger({
  open,
  toggle,
  direction = 'down',
  toggleIconHidden = false,
  title,
  icon,
  isError,
}: TriggerArgs & { title: string; icon: ReactNode; isError?: boolean }) {
  const shouldRotate = direction === 'down' ? open : !open;
  return (
    <div className="flex items-center justify-between">
      <div className="flex  gap-x-4">
        {icon}
        <h3 className="text-title-sm mb-2">{title}</h3>
      </div>
      {!toggleIconHidden && (
        <Button
          variant="ghost"
          size="icon"
          className={cn({ 'relative z-10': isError })}
          onClick={toggle}
          aria-expanded={open}
          aria-label={`${open ? 'Collapse' : 'Expand'} content`}
        >
          <ArrowIcon
            className={cn(
              'text-current transition-transform duration-300 ease-in-out',
              shouldRotate && 'rotate-180',
            )}
          />
        </Button>
      )}
    </div>
  );
}
