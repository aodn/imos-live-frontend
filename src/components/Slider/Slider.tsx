import { forwardRef } from 'react';
import { cn } from '@/utils';

export type SliderProps = {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
  hoverEffect?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'>;

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, min = 0, max = 1, step = 0.01, onChange, className, hoverEffect = true, ...attributes },
  ref,
) {
  // Fill the track up to the thumb. Thumb is larger below md for touch.
  const percent = ((value - min) / (max - min || 1)) * 100;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  };

  return (
    <input
      ref={ref}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={handleChange}
      className={cn(
        'h-1.5 rounded-full appearance-none cursor-pointer',
        '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 md:[&::-webkit-slider-thumb]:w-4 md:[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer',
        '[&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 md:[&::-moz-range-thumb]:w-4 md:[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:cursor-pointer',
        hoverEffect && [
          // Enlarge the thumb and add a soft halo on hover and while dragging
          '[&::-webkit-slider-thumb]:transition-[transform,translate,scale,box-shadow] [&::-moz-range-thumb]:transition-[transform,translate,scale,box-shadow]',
          '[&::-webkit-slider-thumb]:duration-150 [&::-moz-range-thumb]:duration-150',
          'hover:[&::-webkit-slider-thumb]:shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary)_20%,transparent)] active:[&::-webkit-slider-thumb]:shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]',
          'hover:[&::-moz-range-thumb]:shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary)_20%,transparent)] active:[&::-moz-range-thumb]:shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]',
          'hover:[&::-webkit-slider-thumb]:scale-125 active:[&::-webkit-slider-thumb]:scale-125',
          'hover:[&::-moz-range-thumb]:scale-125 active:[&::-moz-range-thumb]:scale-125',
        ],
        className,
      )}
      style={{
        background: `linear-gradient(to right, var(--color-primary) ${percent}%, var(--color-line) ${percent}%)`,
      }}
      data-testid="slider-input"
      {...attributes}
    />
  );
});

Slider.displayName = 'Slider';
