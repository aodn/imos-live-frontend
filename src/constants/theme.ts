// JS mirror of the UI @theme colors in src/index.css (Mapbox, SVG and Highcharts can't read Tailwind classes).
// CSS is the source of truth; theme.spec.ts fails if a value here drifts from index.css.
export const THEME_COLORS = {
  primary: '#3b6e8f',
  primarySoft: '#c5d8e7',
  ink: '#1a2a3a',
  inkMuted: '#4a5b68',
  line: '#d3e0ea',
  surfaceMuted: '#f3f6f9',
  danger: '#d32f2f',
  warning: '#f59e0b',
  success: '#2e7d32',
} as const;

// JS-only colors (map markers, chart series). Not in index.css since no Tailwind class uses them.
export const DATA_COLORS = {
  waveBuoy: '#11b4da',
  mooring: '#f97316',
  estuarineMooring: '#8b5cf6',
  siteNoData: '#aaaaaa',
} as const;

// Categorical series palette for charts, led by the brand colors
export const SERIES_COLORS = [
  THEME_COLORS.primary,
  DATA_COLORS.waveBuoy,
  DATA_COLORS.mooring,
  DATA_COLORS.estuarineMooring,
  THEME_COLORS.success,
  THEME_COLORS.danger,
  THEME_COLORS.warning,
] as const;
