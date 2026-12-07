import { TIMEZONE_LABELS } from '@/constants';
import type { TIMEZONE } from '@/store';
import type { DateFormat, DateFormatFn, DateLabelRenderProps } from '../DateSlider';

type RenderDateLabelArgs = DateLabelRenderProps & { timezone: TIMEZONE };

export function renderDateLabel({ label, timezone }: RenderDateLabelArgs) {
  return (
    <span className="bg-white text-sm text-ink px-3 py-1 rounded-md whitespace-nowrap shadow-lg">
      {label} <span className="text-xs text-ink-subtle">{TIMEZONE_LABELS[timezone]}</span>
    </span>
  );
}

function isFirstOfYear(date: Date) {
  return date.getUTCMonth() === 0 && date.getUTCDate() === 1;
}

function isMonday(date: Date) {
  return date.getUTCDay() === 1;
}

export const dateFormat: DateFormat = {
  label: () => 'DD MMM YYYY',
  scale: (({ date, unit }) => {
    // Weekly labels; Jan's first Monday also shows the year
    if (unit === 'day' && isMonday(date))
      return date.getUTCMonth() === 0 && date.getUTCDate() <= 7 ? 'MMM DD, YYYY' : 'MMM DD';
    if (unit === 'month' && isFirstOfYear(date)) return 'YYYY';
    return '';
  }) satisfies DateFormatFn,
};
