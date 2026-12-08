import type { ProductType } from '@/constants';
import { PRODUCT } from '@/constants';
import type { IconProps } from './withIcon';
import { ThermometerIcon, WaterSurfaceIcon, WaveBuoyIcon, WaveIcon } from './index';

// Not re-exported from ./index: it imports index, so a re-export would be a cycle (TDZ error).
// Single source of truth for each product's icon (sidebar, layers indicator, popups)
export const PRODUCT_ICONS: Record<ProductType, React.FC<IconProps>> = {
  [PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT]: WaveIcon,
  [PRODUCT.GSLA_ANOMALY_SEA_LEVELS]: WaterSurfaceIcon,
  [PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC]: ThermometerIcon,
  [PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC]: ThermometerIcon,
  [PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC]: ThermometerIcon,
  [PRODUCT.WAVE_BUOYS]: WaveBuoyIcon,
  [PRODUCT.MOORING_TIMESERIES_REALTIME]: WaveBuoyIcon,
  [PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC]: WaveBuoyIcon,
};
