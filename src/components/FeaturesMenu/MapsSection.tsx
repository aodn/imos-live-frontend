import { useMapUIStore, setStyle } from '@/store';
import type { StyleTitle } from '@/styles';
import { styles } from '@/styles';
import type { RadioOption } from './RadioOptions';
import { RadioOptions } from './RadioOptions';

const STYLE_OPTIONS: RadioOption<StyleTitle>[] = styles.map(s => ({
  value: s.title as StyleTitle,
  label: s.label,
}));

export function MapsSection() {
  const style = useMapUIStore(s => s.style);

  return (
    <RadioOptions
      name="map-base-layer"
      legend="Map base layer"
      options={STYLE_OPTIONS}
      value={style}
      onChange={setStyle}
    />
  );
}
