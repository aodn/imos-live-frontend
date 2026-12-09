import logoImage from '@/assets/imos_logo_with_title.webp';
import oceanCurrentImage from '@/assets/ocean-current.webp';
import anomalySeaLevelImage from '@/assets/sea-levels.webp';
import waveBuoysImage from '@/assets/wave-buoys.webp';
import mooringImage from '@/assets/mooring.webp';
import sstImage from '@/assets/sst.webp';
import mooringEstuarineImage from '@/assets/mooring-estuarine.webp';
import type { ProductType } from '@/constants';
import { PRODUCT, PRODUCTS } from '@/constants';
import { PRODUCT_ICONS } from '../Icons/productIcons';
import type { LayersDataset } from './MainSidebarContent';
import type { ImageType } from '@/types';
import { setProductEnabledByProduct } from '@/store';

export const headerData = {
  title: 'IMOS Live',
  image: {
    src: logoImage,
    alt: 'IMOS Logo',
    height: 63,
    width: 147,
  },
};

/**
 * Sidebar-specific presentation for each featured product. The factual product
 * copy (`description`, `portalLink`, `layerId`) is the single source of truth in
 * `PRODUCTS` (`@/constants`); only the display title and image live here (icons: `PRODUCT_ICONS`).
 * The array order is the order cards appear in the sidebar.
 */
type FeaturedPresentation = {
  product: ProductType;
  title: string;
  image: ImageType;
};

const featuredPresentation: FeaturedPresentation[] = ((products: ProductType[]) => {
  return [
    {
      product: PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT,
      title: 'GSLA Ocean geostrophic current',
      image: { src: oceanCurrentImage, alt: 'GSLA Ocean geostrophic current' },
    },
    {
      product: PRODUCT.GSLA_ANOMALY_SEA_LEVELS,
      title: 'GSLA sea level anomaly',
      image: { src: anomalySeaLevelImage, alt: 'GSLA sea level anomaly' },
    },
    {
      product: PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC,
      title: 'AusTemp: Sea Surface Temperature anomaly (SSTa) 14d mosaic',
      image: { src: sstImage, alt: 'AusTemp: Sea Surface Temperature anomaly (SSTa) 14d mosaic' },
    },
    {
      product: PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC,
      title: 'AusTemp: Sea Surface Temperature (SST) 14d Mosaic',
      image: { src: sstImage, alt: 'AusTemp: Sea Surface Temperature (SST) 14d Mosaic' },
    },
    {
      product: PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC,
      title: 'Marine heatwave sea surface temperature MHW Category Mosaic',
      image: { src: sstImage, alt: 'Marine heatwave MHW Category Mosaic' },
    },
    {
      product: PRODUCT.WAVE_BUOYS,
      title: 'Wave buoys',
      image: { src: waveBuoysImage, alt: 'Wave buoys' },
    },
    {
      product: PRODUCT.MOORING_TIMESERIES_REALTIME,
      title: 'Mooring timeseries real-time',
      image: { src: mooringImage, alt: 'Mooring timeseries real-time' },
    },
    {
      product: PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
      title: 'Estuarine & coastal water quality monitoring real-time QC',
      image: {
        src: mooringEstuarineImage,
        alt: 'Estuarine & coastal water quality monitoring real-time QC',
      },
    },
  ].filter(({ product }) => products.includes(product));
})([
  PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT,
  PRODUCT.GSLA_ANOMALY_SEA_LEVELS,
  PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC,
  PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC,
  // PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC,
  PRODUCT.WAVE_BUOYS,
  PRODUCT.MOORING_TIMESERIES_REALTIME,
  PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
]);

export const featuredDataset: LayersDataset[] = featuredPresentation.map(
  ({ product, title, image }) => {
    const Icon = PRODUCT_ICONS[product];
    return {
      product,
      title,
      image,
      icon: <Icon size="lg" />,
      description: PRODUCTS[product].description,
      portalLink: PRODUCTS[product].portalLink,
      layerId: PRODUCTS[product].layerId,
      visible: false,
      isError: false,
      addToMap: setProductEnabledByProduct,
    };
  },
);
