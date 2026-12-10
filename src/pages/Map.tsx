import { Helmet } from 'react-helmet-async';
import logImage from '@/assets/imos_logo_with_title.webp';
import {
  DateSelectionBar,
  Drawer,
  FeaturesMenu,
  ClockIcon,
  GlobeFilledIcon,
  OptionsIcon,
  LayersIndicator,
  MainSidebarContent,
  Header as MapHeader,
  RulerIcon,
  Sidebar,
  SiteLegend,
  Skeleton,
} from '@/components';
import { PRODUCT_ICONS } from '@/components/Icons/productIcons';
import { PRODUCT } from '@/constants';
import { useViewportSize } from '@/hooks';
import { useDrawerStore, closeLeftDrawer, openLeftDrawer } from '@/store';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';

const MapComponent = lazy(() =>
  import('@/components/MapComponent').then(m => ({ default: m.MapComponent })),
);

// Products shown in the mobile layers indicator, in display order
const LAYERS_INDICATOR_PRODUCTS = [
  PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT,
  PRODUCT.GSLA_ANOMALY_SEA_LEVELS,
  PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC,
  PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC,
  PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC,
  PRODUCT.WAVE_BUOYS,
  PRODUCT.MOORING_TIMESERIES_REALTIME,
  PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
];

const MODE_TITLE_PREFIX: Record<string, string> = {
  development: '[DEV] ',
  edge: '[EDGE] ',
};

export function Map() {
  const { isSmallScreen } = useViewportSize();
  const leftDrawer = useDrawerStore(s => s.leftDrawer);
  const [dateBarCollapsed, setDateBarCollapsed] = useState(false);
  const toggleDateBarCollapsed = useCallback(() => setDateBarCollapsed(prev => !prev), []);

  useEffect(() => {
    if (!isSmallScreen) closeLeftDrawer();
  }, [isSmallScreen]);

  const mapContent = useMemo(
    () => (
      <div className="h-full w-full flex flex-col">
        <MapHeader
          className="md:hidden"
          onMenuClick={() => openLeftDrawer(<MainSidebarContent />)}
          image={{
            src: logImage,
            alt: 'IMOS Logo',
            height: 63,
            width: 147,
          }}
          title="IMOS Live"
        />
        <div className="@container flex-1 w-full relative">
          <Drawer
            isOpen={leftDrawer.isOpen}
            closeDrawer={closeLeftDrawer}
            snapMode={leftDrawer.snapMode}
            direction={leftDrawer.direction}
            snapPoints={['85%']}
            children={leftDrawer.content}
            className="absolute!"
            contentWrapperClassName="p-0 bg-surface-sidebar"
            handleHidden
            closeIconHidden
          />
          <LayersIndicator
            className="md:hidden absolute top-10 left-4 z-10"
            layers={LAYERS_INDICATOR_PRODUCTS.map(product => ({
              Icon: PRODUCT_ICONS[product],
              product,
            }))}
          />
          <Suspense
            fallback={
              <div className="absolute inset-0 flex items-center justify-center">
                <Skeleton className="absolute inset-0 rounded-none" fill />
                <img
                  src={logImage}
                  alt="IMOS Logo"
                  width={147}
                  height={63}
                  className="relative z-10 w-32 h-auto aspect-147/63 animate-pulse opacity-70"
                />
              </div>
            }
          >
            <MapComponent key={isSmallScreen ? 'mobile' : 'desktop'} />
          </Suspense>
          <div className="absolute bottom-2 inset-x-2 flex justify-center @xl:justify-start pointer-events-none">
            <DateSelectionBar
              className="pointer-events-auto @xl:w-full"
              collapsed={dateBarCollapsed && !isSmallScreen}
              onToggleCollapsed={toggleDateBarCollapsed}
            />
          </div>

          <SiteLegend className="hidden md:flex absolute top-2 right-2 z-10" />

          <FeaturesMenu
            className="absolute top-2 md:top-14 right-2 z-10"
            iconSize="lg"
            features={[
              { icon: OptionsIcon, label: 'Options' },
              { icon: GlobeFilledIcon, label: 'Maps' },
              { icon: ClockIcon, label: 'Timezone' },
              ...(isSmallScreen ? [] : [{ icon: RulerIcon, label: 'Measure distance' as const }]),
            ]}
          />
        </div>
      </div>
    ),
    [
      isSmallScreen,
      leftDrawer.content,
      leftDrawer.direction,
      leftDrawer.isOpen,
      leftDrawer.snapMode,
      dateBarCollapsed,
      toggleDateBarCollapsed,
    ],
  );

  return (
    <>
      <Helmet>
        <title>{`${MODE_TITLE_PREFIX[import.meta.env.MODE] ?? ''}Map — IMOS Live`}</title>
        <meta
          name="description"
          content="Explore real-time ocean data including sea surface temperature, geostrophic currents, and wave buoys across the Australasian region."
        />
      </Helmet>
      <div className="overflow-hidden h-full w-full">
        {isSmallScreen ? (
          <div className="h-full w-full">{mapContent}</div>
        ) : (
          <Sidebar width={540} sidebarContent={<MainSidebarContent />}>
            {mapContent}
          </Sidebar>
        )}
      </div>
    </>
  );
}
