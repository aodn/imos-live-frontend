import { useMapUIStore, setProductEnabledByProduct } from '@/store';
import { cn } from '@/utils';
import { useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';
import { CloseIcon } from '../Icons';
import type { IconProps } from '../Icons';
import { PRODUCTS } from '@/constants';
import type { ProductType } from '@/constants';

type LayersIndicatorProps = {
  layers: {
    Icon: React.ComponentType<IconProps>;
    product: ProductType;
  }[];
  className?: string;
};

export function LayersIndicator({ layers, className }: LayersIndicatorProps) {
  const { productEnabled } = useMapUIStore(
    useShallow(s => ({
      productEnabled: s.productEnabled,
    })),
  );

  // First tap shows the tooltip and close icon, second tap disables the product.
  const [armedProduct, setArmedProduct] = useState<ProductType>();
  const armed = armedProduct && productEnabled[armedProduct] ? armedProduct : undefined;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!armed) return;
    const onClickCapture = (e: MouseEvent) => {
      const target = e.target as Element;
      if (containerRef.current?.contains(target)) return;
      if (target.closest('.mapboxgl-map')) {
        e.stopPropagation();
        e.preventDefault();
      }
      setArmedProduct(undefined);
    };
    document.addEventListener('click', onClickCapture, true);
    return () => document.removeEventListener('click', onClickCapture, true);
  }, [armed]);

  const handleClick = (product: ProductType) => () => {
    if (armed === product) {
      setArmedProduct(undefined);
      setProductEnabledByProduct(product, false);
    } else {
      setArmedProduct(product);
    }
  };

  return (
    <div ref={containerRef} className={cn('flex flex-col gap-y-4', className)}>
      {layers.map(({ Icon, product }) => {
        const isArmed = armed === product;
        return (
          <Tooltip
            key={'LayersIndicator-' + product}
            content={PRODUCTS[product].name}
            side="right"
            open={isArmed}
            className={cn({ hidden: !productEnabled[product] })}
          >
            <Button
              variant="glass"
              aria-label={(isArmed ? 'close' : 'select') + product}
              className={cn('relative h-10 w-10 rounded flex justify-center items-center', {
                'bg-none bg-danger/60 hover:bg-danger/60 border-transparent inset-shadow-none':
                  isArmed,
              })}
              onClick={handleClick(product)}
            >
              {isArmed ? <CloseIcon size="lg" color="white" /> : <Icon size="lg" />}
            </Button>
          </Tooltip>
        );
      })}
    </div>
  );
}
