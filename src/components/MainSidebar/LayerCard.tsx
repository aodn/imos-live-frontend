import type { TilesProduct } from '@/constants';
import { isSiteProduct, PRODUCT } from '@/constants';
import { cn } from '@/utils';
import type { ReactNode } from 'react';
import { Button } from '../Button';
import type { TriggerArgs } from '../Collapsible';
import { CollapsibleComponent } from '../Collapsible';
import { AddCircleIcon, ArrowIcon, MinusCircleIcon, VectorIcon } from '../Icons';
import { Image } from '../Image';
import type { LayersDataset } from './MainSidebarContent';
import { LatestDateButton } from './LatestDateButton';
import { TilesLegendSection } from './TilesLegendSection';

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
      void import('../Highcharts/charts/WaveBuoyChart');
    } else if (isSiteProduct(product)) {
      void import('../Highcharts/charts/MooringChart');
    }
  };

  return (
    <CollapsibleComponent
      wrapperClassName="rounded-xl shadow-md bg-white border border-line p-4"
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
    <div className="flex items-start justify-between">
      <div className="flex gap-x-4">
        {icon}
        <h3 className="text-title-sm mb-2">{title}</h3>
      </div>
      {!toggleIconHidden && (
        <Button
          variant="ghost"
          size="icon"
          className={cn('shrink-0', { 'relative z-10': isError })}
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
