import type { TIMEZONE } from '@/store';
import { useMapUIStore, setTimezone } from '@/store';
import type { RadioOption } from './RadioOptions';
import { RadioOptions } from './RadioOptions';

const TIMEZONE_OPTIONS: RadioOption<TIMEZONE>[] = [
  { value: 'UTC', label: 'UTC' },
  { value: 'LOCAL', label: 'Local time' },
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
