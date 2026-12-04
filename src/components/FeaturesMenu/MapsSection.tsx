import { useMapUIStore, setStyle } from '@/store';
import type { StyleTitle } from '@/styles';
import type { RadioOption } from './RadioOptions';
import { RadioOptions } from './RadioOptions';

// Display order and labels of the base map styles.
const STYLE_OPTIONS: RadioOption<StyleTitle>[] = [
  { value: 'Streets', label: 'Street map' },
  { value: 'ESRIWorldImagery', label: 'World Imagery' },
  { value: 'Dark', label: 'Dark map' },
];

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
