import type { TIMEZONE } from '@/store';
import { TIMEZONE_LABELS } from '@/constants';
import { useMapUIStore, setTimezone } from '@/store';
import type { RadioOption } from './RadioOptions';
import { RadioOptions } from './RadioOptions';

const TIMEZONE_OPTIONS: RadioOption<TIMEZONE>[] = [
  { value: 'UTC', label: TIMEZONE_LABELS.UTC },
  { value: 'LOCAL', label: TIMEZONE_LABELS.LOCAL },
];

export function TimezoneSection() {
  const timezone = useMapUIStore(s => s.timezone);

  return (
    <RadioOptions
      name="timezone"
      legend="Timezone"
      options={TIMEZONE_OPTIONS}
      value={timezone}
      onChange={setTimezone}
    />
  );
}
