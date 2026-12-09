import { forwardRef } from 'react';
import { cn } from '@/utils';

export type SliderProps = {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type'>;

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, min = 0, max = 1, step = 0.01, onChange, className, ...attributes },
  ref,
) {
  // Fill the track up to the thumb.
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
        '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer',
        '[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:cursor-pointer',
        // Enlarge the thumb on hover and while dragging
        '[&::-webkit-slider-thumb]:transition-transform [&::-moz-range-thumb]:transition-transform',
        'hover:[&::-webkit-slider-thumb]:scale-125 active:[&::-webkit-slider-thumb]:scale-125',
        'hover:[&::-moz-range-thumb]:scale-125 active:[&::-moz-range-thumb]:scale-125',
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
