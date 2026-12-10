import { useMemo, type CSSProperties, type RefObject } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Button } from '../Button';
import { DatePicker } from '../DatePicker';
import {
  useDateSliderState,
  type DateSliderStore,
  type NaiveDateTime,
  type SliderExposedMethod,
} from '../DateSlider';
import { cn } from '@/utils';
import { TIMEZONE_LABELS } from '@/constants';
import { useMapUIStore } from '@/store';

dayjs.extend(utc);

/** Rendered width (px) of the selection panel. */
export const SELECTION_PANEL_WIDTH = 196;

const ARROW_BUTTON_CLASS =
  'rounded w-11 h-full md:w-fit md:h-fit disabled:opacity-40 disabled:cursor-not-allowed';

const LABEL_FORMAT = 'D MMM YYYY';

type DateSelectionPanelProps = {
  /** Store the slider publishes its live selected date to. */
  store: DateSliderStore;
  /** Slider's imperative handle — drives prev/next stepping. */
  sliderRef: RefObject<SliderExposedMethod | null>;
  /** Shown until the slider has published its first live state. */
  fallbackDate: NaiveDateTime;
  /** Earliest selectable date (naive, timezone-free, inclusive) for the picker. */
  min: NaiveDateTime;
  /** Exclusive upper bound (naive, timezone-free) — one day past the last selectable date. */
  max: NaiveDateTime;
  className?: string;
};

/**
 * The left cap of the DateSelectionBar: the current date label, a date picker,
 * and prev/next steppers. Rendered as a sibling of the slider (not inside it) so
 * it can read and drive the slider through its store and imperative handle. Reads the live selected date from
 * the slider's {@link DateSliderStore} and drives it via the imperative handle.
 */
export function DateSelectionPanel({
  store,
  sliderRef,
  fallbackDate,
  min,
  max,
  className,
}: DateSelectionPanelProps) {
  const { pointDate } = useDateSliderState(store);
  const date = pointDate ?? fallbackDate;
  const dateLabel = useMemo(() => dayjs.utc(date).format(LABEL_FORMAT), [date]);
  const timezone = useMapUIStore(s => s.timezone);
  // `max` is exclusive, so the last selectable day is one day before it.
  const isAtMin = !dayjs.utc(date).startOf('day').isAfter(dayjs.utc(min).startOf('day'));
  const isAtMax = !dayjs
    .utc(date)
    .startOf('day')
    .isBefore(dayjs.utc(max).subtract(1, 'day').startOf('day'));

  return (
    <div
      style={{ '--panel-w': `${SELECTION_PANEL_WIDTH}px` } as CSSProperties}
      className={cn(
        'w-64 md:w-(--panel-w) flex items-center gap-0.5 bg-white/60 rounded-xl shadow-md h-11 px-1 shrink-0 overflow-hidden',
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={() => sliderRef.current?.moveByStep('backward', 'point')}
        disabled={isAtMin}
        className={ARROW_BUTTON_CLASS}
        aria-label="Previous date"
      >
        <ChevronLeftIcon className="size-6 md:size-4" />
      </Button>
      {/* Picking drives the slider via the imperative path: it moves the handle
          and fires the slider's onChange (→ store + URL), same as a date jump. */}
      <DatePicker
        value={date}
        min={min}
        max={max}
        onChange={picked => sliderRef.current?.setDateTime(picked)}
      />
      <span className="text-sm font-semibold text-ink flex-1 text-center whitespace-nowrap tabular-nums">
        {dateLabel} <span className="text-xs text-ink-subtle">{TIMEZONE_LABELS[timezone]}</span>
      </span>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => sliderRef.current?.moveByStep('forward', 'point')}
        disabled={isAtMax}
        className={ARROW_BUTTON_CLASS}
        aria-label="Next date"
      >
        <ChevronRightIcon className="size-6 md:size-4" />
      </Button>
    </div>
  );
}
