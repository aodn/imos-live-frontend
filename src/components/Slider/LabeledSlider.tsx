import { forwardRef, useId } from 'react';
import { cn } from '@/utils';
import type { SliderProps } from './Slider';
import { Slider } from './Slider';

export type LabeledSliderProps = {
  label: string;
  icon?: React.ReactNode;
  decimals?: number;
  formatValue?: (value: number) => string;
  className?: string;
  sliderClassName?: string;
  labelClassName?: string;
  valueClassName?: string;
} & SliderProps;

export const LabeledSlider = forwardRef<HTMLInputElement, LabeledSliderProps>(
  function LabeledSlider(
    {
      label,
      icon,
      value,
      decimals = 2,
      formatValue,
      className,
      sliderClassName,
      labelClassName,
      valueClassName,
      ...sliderProps
    },
    ref,
  ) {
    const id = useId();

    return (
      <div className={cn('flex flex-col gap-1.5 w-full', className)} data-testid="labeled-slider">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className={cn(
              'flex items-center gap-2 text-sm font-medium text-ink-muted whitespace-nowrap',
              labelClassName,
            )}
          >
            {icon}
            {label}
          </label>
          <span
            className={cn('text-sm font-medium text-primary tabular-nums', valueClassName)}
            data-testid="slider-value"
          >
            {formatValue ? formatValue(value) : value.toFixed(decimals)}
          </span>
        </div>
        <Slider
          ref={ref}
          id={id}
          value={value}
          className={cn('w-full', sliderClassName)}
          {...sliderProps}
        />
      </div>
    );
  },
);

LabeledSlider.displayName = 'LabeledSlider';
