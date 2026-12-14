import { TIMEZONE_LABELS } from '@/constants';
import type { TIMEZONE } from '@/store';
import { utcToTimezoneString } from '@/utils';

// A reading newer than this counts as "live".
const LIVE_WINDOW_MS = 6 * 60 * 60 * 1000;

// "5 Dec 2026, 11:15 Local".
export function formatReadingTime(timestamp: number | string, timezone: TIMEZONE): string {
  const time = utcToTimezoneString(timestamp, timezone, 'D MMM YYYY, HH:mm');
  return `${time} ${TIMEZONE_LABELS[timezone]}`;
}

export function isLiveReading(timestamp: number): boolean {
  return Date.now() - timestamp <= LIVE_WINDOW_MS;
}

// "26 Nov 2026 – 9 Dec 2026". Both ends always include the year.
export function formatRangeLabel(min: number, max: number, timezone: TIMEZONE): string {
  const start = utcToTimezoneString(min, timezone, 'D MMM YYYY');
  const end = utcToTimezoneString(max, timezone, 'D MMM YYYY');
  return `${start} – ${end}`;
}
