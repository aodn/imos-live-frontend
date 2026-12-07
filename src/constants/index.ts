// Narrow, explicit barrel — no `export *`. Add an entry here when a new symbol
// becomes part of the public constants surface.

// Products
export {
  PRODUCT,
  PRODUCTS,
  MAX_VECTOR_SPEED,
  TILES_GROUP,
  SCALAR_TILES_GROUP,
  SITE_GROUP,
  isSiteProduct,
  extractProductVariables,
  getCollectionIdForProduct,
  COLLECTION_IDS,
} from './products';
export type {
  ProductType,
  TilesProduct,
  ParticleTilesProduct,
  ScalarTilesProduct,
  SiteProduct,
  MooringProduct,
  ProductName,
  BuoyLayer,
  BuoySource,
  MooringLayer,
  MooringSource,
} from './products';

// Legends
export { PRODUCTLEGENDS, SITE_LEGEND_ITEMS } from './legends';
export type { LegendArgs, SiteMarkerShape } from './legends';

// LOD zoom-activation thresholds
export { LOD_ZOOM_THRESHOLDS } from './products';

// Colors / palettes
export {
  rdBuR,
  ocean_to_terrain,
  cmocean_thermal,
  classic_rainbow,
  x_rainbow,
  MHW_CATEGORY_LEGEND_COLORS,
  COLOR_OPTIONS,
  CONTINUOUS_PRODUCT_COLOR_OPTIONS,
} from './colors';
export type { ColorOptionKey, ContinuousDataColorOptionKey } from './colors';

// Layer / source ID strings
export {
  SITE_CLUSTER_SOURCE_ID,
  SITE_CLUSTER_LAYER_ID,
  SITE_CLUSTER_LABEL_LAYER_ID,
  UNCLUSTERED_WAVE_BUOYS_LAYER_ID,
  UNCLUSTERED_MOORING_LAYER_ID,
  UNCLUSTERED_ESTUARINE_MOORING_LAYER_ID,
  TRIANGLE_MARKER_IMAGE_ID,
  ZOOM_LIMIT_TEMP_POINTS_SOURCE_ID,
  ZOOM_LIMIT_TEMP_POINTS_CONNECTION_LINES_SOURCE_ID,
  ZOOM_LIMIT_TEMP_POINTS_LAYER_ID,
  ZOOM_LIMIT_TEMP_POINTS_CONNECTION_LINES_LAYER_ID,
  MEASURE_POINTS_LAYER_ID,
  MEASURE_POINTS_SOURCE_ID,
  MEASURE_LINES_LAYER_ID,
  MEASURE_LINES_SOURCE_ID,
  WORLD_LAND_SOURCE_ID,
  ISOBATH_SOURCE_ID,
  ISOBATH_LINE_LAYER_ID,
  ISOBATH_LABEL_LAYER_ID,
  ISOBATH_LABEL_SOURCE_ID,
  WORLD_LAND_BORDER_LAYER_ID,
  WORLD_LAND_FILL_LAYER_ID,
} from './layers';

// Mapbox layer paint/layout specs
export {
  SITE_CLUSTER_LAYER_CONFIG,
  SITE_CLUSTER_LABEL_LAYER_CONFIG,
  UNCLUSTERED_WAVE_BUOYS_LAYER_CONFIG,
  UNCLUSTERED_MOORING_LAYER_CONFIG,
  UNCLUSTERED_ESTUARINE_MOORING_LAYER_CONFIG,
  ZOOM_LIMIT_TEMPPOINT_LAYER_PARTIAL,
  ZOOM_LIMIT_TEMP_CONNECTION_LINES_LAYER_PARTIAL,
  MEASURE_POINT_CONFIG,
  MEASURE_LINES_CONFIG,
  WORLD_LAND_BORDER_CONFIG,
  ISOBATH_LINE_CONFIG,
  ISOBATH_LABEL_CONFIG,
  WORLD_LAND_FILL_CONFIG,
} from './layers';
export type { SiteLayerConfig } from './layers';

// Render-order registry
export { LAYERS_ORDER } from './layers';

// Initial map state + map-related numeric thresholds
export {
  CLUSTER_MAX_ZOOM,
  MAX_ZOOM,
  INITIAL_STYLE,
  DEFAULT_VIEW_BOUNDS,
  DATE_RANGE,
  INITIAL_DATE,
  INITIAL_WORLD_BOUNDARIES_ENABLED,
  INITIAL_ISOBATHS_ENABLED,
  INITIAL_DISTANCE_MEASUREMENT_ENABLED,
  MIN_EXPORT_MAP_WIDTH,
  INITIAL_PRODUCT_ENABLED,
  INITIAL_PRODUCT_ERROR,
  INITIAL_PRODUCT_LOADING,
  INITIAL_PARTICLE_CONFIG,
  INITIAL_TIMEZONE,
  TIMEZONE_LABELS,
} from './mapConfig';

// Viewport
export { BREAKPOINT } from './layout';

// Site product thresholds
export { SITE_MIN_DATE } from './mapConfig';
