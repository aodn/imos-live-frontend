import { type RefObject } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { Button } from '../Button';
import { Dropdown, type DropdownOption } from '../Dropdown';
import {
  useDateSliderState,
  type DateSliderStore,
  type SliderExposedMethod,
  type TimeUnit,
} from '../DateSlider';

const ALLOWED_TIME_UNITS: readonly TimeUnit[] = ['day', 'month'];

type TimeUnitSelectorProps = {
  /** Store the slider publishes its live time unit / range validity to. */
  store: DateSliderStore;
  /** Slider's imperative handle — used to commit a time unit change. */
  sliderRef: RefObject<SliderExposedMethod | null>;
};

/**
 * The right card of the DateSelectionBar: a dropdown for the slider's time
 * unit. Rendered as a sibling of the slider; reads the active unit
 * and month validity from the slider's {@link DateSliderStore} and commits
 * changes through the imperative handle (which resets scroll + re-centres).
 */
export function TimeUnitSelector({ store, sliderRef }: TimeUnitSelectorProps) {
  const { timeUnit, isMonthValid } = useDateSliderState(store);

  const currentUnit = ALLOWED_TIME_UNITS.includes(timeUnit) ? timeUnit : ALLOWED_TIME_UNITS[0];

  const selectTimeUnit = (unit: TimeUnit) => sliderRef.current?.setTimeUnit(unit);

  const timeUnitOptions: DropdownOption[] = ALLOWED_TIME_UNITS.map(unit => ({
    value: unit,
    label: unit,
    disabled: unit === 'month' && !isMonthValid,
  }));

  return (
    <Dropdown
      className="flex h-11 w-24 shrink-0"
      options={timeUnitOptions}
      value={currentUnit}
      onChange={value => selectTimeUnit(value as TimeUnit)}
      position="top"
      closeOnMouseLeave
      maxHeight="160px"
      dropdownClassName="rounded-xl shadow-lg border-none overflow-hidden min-w-24 mb-0 left-1/2 -translate-x-1/2"
      showSelectedCheck={false}
      optionClassName="justify-center capitalize text-sm font-semibold text-ink bg-white enabled:hover:bg-primary-soft/70"
      selectedOptionClassName="bg-primary-soft text-ink enabled:hover:bg-primary-soft/70"
      renderTrigger={({ open, toggle, isOpen }) => (
        <Button
          variant="floating"
          onClick={toggle}
          onMouseEnter={open}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          data-testid="time-unit-trigger"
          // Fixed size: Dropdown wraps the trigger in a shrink-to-fit span, so w-full would collapse
          className="h-11 w-24 gap-2 rounded-xl bg-white/60 hover:bg-primary-soft text-sm font-semibold text-ink capitalize select-none"
        >
          {currentUnit}
          <ChevronDownIcon className="w-4 h-4 text-current" />
        </Button>
      )}
    />
  );
}
