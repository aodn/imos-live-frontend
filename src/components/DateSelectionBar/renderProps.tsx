import type { DateFormat, DateFormatFn, DateLabelRenderProps } from '../DateSlider';

export function renderDateLabel({ label }: DateLabelRenderProps) {
  return (
    <span className="bg-white text-sm text-ink px-3 py-1 rounded-md whitespace-nowrap shadow-lg">
      {label}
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
