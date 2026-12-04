import ESRIWorldImagery from './ESRIWorldImagery.json';
import StreetWithBathymetry from './StreetWithBathymetry.json';

// `label` is the user-facing name shown in the base layer picker.
type MapboxStyle = { title: 'Dark' | 'Satellite'; label: string; source: string };
type ESRIWorldImageryStyle = {
  title: 'ESRIWorldImagery';
  label: string;
  source: typeof ESRIWorldImagery;
};
type StreetWithBathymetryStyle = {
  title: 'Streets';
  label: string;
  source: typeof StreetWithBathymetry;
};

export type Style = MapboxStyle | ESRIWorldImageryStyle | StreetWithBathymetryStyle;

const mapboxStyles: MapboxStyle[] = [
  { title: 'Dark', label: 'Dark map', source: 'mapbox://styles/mapbox/dark-v11' },
];

export const customStyles: (ESRIWorldImageryStyle | StreetWithBathymetryStyle)[] = [
  { title: 'Streets', label: 'Street map', source: StreetWithBathymetry },
  { title: 'ESRIWorldImagery', label: 'World Imagery', source: ESRIWorldImagery },
];

// Order is the display order in the base layer picker; the first entry is the fallback style.
export const styles: Style[] = [...customStyles, ...mapboxStyles];

export type StyleTitle = 'Dark' | 'Streets' | 'ESRIWorldImagery';
export type StyleSource =
  | 'mapbox://styles/mapbox/dark-v11'
  | typeof ESRIWorldImagery
  | typeof StreetWithBathymetry;

export const isobathStyle = {
  title: 'bathymetry',
  source: 'mapbox://mapbox.mapbox-bathymetry-v2',
};

export const worldLandStyle = {
  title: 'countryBoundaries',
  source: 'mapbox://mapbox.country-boundaries-v1',
};
