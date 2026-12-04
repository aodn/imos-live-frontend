import { cn } from '@/utils';
import { ITEM_LABEL_CLASS } from './styles';

export type RadioOption<T extends string> = { value: T; label: string };

export type RadioOptionsProps<T extends string> = {
  name: string;
  legend: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

// Single-choice list used by the FeaturesMenu panels.
export function RadioOptions<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: RadioOptionsProps<T>) {
  return (
    <fieldset className="py-2">
      <legend className="sr-only">{legend}</legend>
      {options.map(option => (
        <label
          key={option.value}
          className={cn(
            'flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-surface-muted',
            ITEM_LABEL_CLASS,
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="size-5 accent-primary cursor-pointer"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
