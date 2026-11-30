import { Helmet } from 'react-helmet-async';
import logImage from '@/assets/imos_logo_with_title.webp';
import {
  CollapsibleComponent,
  CollapsibleTrigger,
  DateSelectionBar,
  DragWrapper,
  Drawer,
  FeaturesMenu,
  LayersIcon,
  LayersIndicator,
  MainSidebarContent,
  Header as MapHeader,
  MapsIcon,
  Sidebar,
  ThermometerIcon,
  WaterSurfaceIcon,
  WaveBuoyIcon,
  WaveIcon,
} from '@/components';
import { Skeleton } from '@/components/Skeleton';
import { PRODUCT } from '@/constants';
import { useViewportSize } from '@/hooks';
import { useDrawerStore, closeLeftDrawer, openLeftDrawer } from '@/store';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

const MapComponent = lazy(() =>
  import('@/components/MapComponent').then(m => ({ default: m.MapComponent })),
);

const MODE_TITLE_PREFIX: Record<string, string> = {
  development: '[DEV] ',
  edge: '[EDGE] ',
};

const DATE_SELECTION_BAR_DRAG_HANDLE = 'date-selection-bar-drag-handle';
const FEATURES_PANEL_DRAG_HANDLE = 'features-panel-drag-handle';

export function Map() {
  const { isSmallScreen } = useViewportSize();
  const leftDrawer = useDrawerStore(s => s.leftDrawer);
  const [dateBarCollapsed, setDateBarCollapsed] = useState(false);
  const toggleDateBarCollapsed = useCallback(() => setDateBarCollapsed(prev => !prev), []);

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
        <div className="flex-1 w-full relative">
          <Drawer
            isOpen={leftDrawer.isOpen}
            closeDrawer={closeLeftDrawer}
            snapMode={leftDrawer.snapMode}
            direction={leftDrawer.direction}
            snapPoints={['85%']}
            children={leftDrawer.content}
            className="absolute!"
            contentWrapperClassName="px-2"
            handleHidden
            closeIconHidden
          />
          <LayersIndicator
            className="md:hidden absolute top-10 left-4 z-10"
            layers={[
              { Icon: WaveIcon, product: PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT },
              { Icon: WaterSurfaceIcon, product: PRODUCT.GSLA_ANOMALY_SEA_LEVELS },
              { Icon: WaveBuoyIcon, product: PRODUCT.WAVE_BUOYS },
              { Icon: WaveBuoyIcon, product: PRODUCT.MOORING_TIMESERIES_REALTIME },
              {
                Icon: WaveBuoyIcon,
                product: PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
              },
              { Icon: ThermometerIcon, product: PRODUCT.AUSTEMP_HEATWAVE_SST_MOSAIC },
              { Icon: ThermometerIcon, product: PRODUCT.AUSTEMP_HEATWAVE_SSTA_MOSAIC },
              { Icon: ThermometerIcon, product: PRODUCT.AUSTEMP_HEATWAVE_MHW_CATEGORY_MOSAIC },
            ]}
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
          <DragWrapper
            boundary="parent"
            dragHandleClassName={DATE_SELECTION_BAR_DRAG_HANDLE}
            className={dateBarCollapsed ? 'w-fit' : 'md:w-full md:max-w-5xl'}
            initialPosition={{ x: 0, y: 8 }}
            relative="bottomCenter"
            keepAnchored
          >
            <DateSelectionBar
              dragHandleClassName={DATE_SELECTION_BAR_DRAG_HANDLE}
              collapsed={dateBarCollapsed}
              onToggleCollapsed={toggleDateBarCollapsed}
            />
          </DragWrapper>

          <DragWrapper
            boundary="parent"
            dragHandleClassName={FEATURES_PANEL_DRAG_HANDLE}
            initialPosition={{ x: 10, y: 20 }}
            relative="topRight"
          >
            <CollapsibleComponent
              defaultOpen={!isSmallScreen}
              wrapperClassName="w-14 md:min-w-72 bg-primary-soft rounded-xl"
              trigger={({ open, toggle, toggleIconHidden }) => (
                <CollapsibleTrigger
                  open={open}
                  toggle={toggle}
                  toggleIconHidden={toggleIconHidden}
                  dragHandleClass={FEATURES_PANEL_DRAG_HANDLE}
                />
              )}
            >
              <FeaturesMenu
                features={[
                  { icon: LayersIcon, label: 'Options' },
                  { icon: MapsIcon, label: 'Maps' },
                ]}
              />
            </CollapsibleComponent>
          </DragWrapper>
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
