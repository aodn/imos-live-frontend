import { withIcon } from './withIcon';
import Close from './close.svg?react';
import Menu from './menu.svg?react';
import Arrow from './arrow_down.svg?react';
import DragIndicator from './drag_indicator.svg?react';
import Maps from './maps.svg?react';
import Layers from './layers.svg?react';
import Measures from './meaurement.svg?react';
import AddCircle from './add_circle.svg?react';
import MinusCircle from './minus_circle.svg?react';
import Hand from './hand.svg?react';
import Alert from './alert.svg?react';
import Config from './config.svg?react';
import Search from './search.svg?react';
import MapLayers from './map_layers.svg?react';
import WaterSurface from './water_surface.svg?react';
import Wave from './wave.svg?react';
import Radar from './radar.svg?react';
import Satellite from './satellite.svg?react';
import Widgets from './widgets.svg?react';
import Triangle from './triangle.svg?react';
import ImageError from './image_error.svg?react';
import Loader from './loader.svg?react';
import Loader2 from './loader_2.svg?react';
import Check from './check.svg?react';
import {
  ArrowRight,
  ClockFading,
  Earth,
  Gauge,
  Globe,
  MapPin,
  Maximize2,
  RulerDimensionLine,
  Ruler,
  Thermometer,
} from 'lucide-react';
import ZoomReset from './zoom-reset.svg?react';
import Plus from './plus.svg?react';
import Minus from './minus.svg?react';
import Renew from './renew.svg?react';
import FullScreen from './fullscreen.svg?react';
import CloseFullScreen from './close_fullscreen.svg?react';
import WaveBuoy from './wave_buoy.svg?react';
import Vector from './vector.svg?react';
import Download from './download.svg?react';
import Calendar from './calender.svg?react';
import GlobeFilled from './globe_filled.svg?react';
import Options from './options.svg?react';
import Particles from './particles.svg?react';
import Isobaths from './isobaths.svg?react';

export const VectorIcon = withIcon(Vector);
export const DownloadIcon = withIcon(Download);
export const WaveBuoyIcon = withIcon(WaveBuoy);
export const CloseIcon = withIcon(Close);
export const MenuIcon = withIcon(Menu);
export const ArrowIcon = withIcon(Arrow);
export const DragIndicatorIcon = withIcon(DragIndicator);
export const MapsIcon = withIcon(Maps);
export const LayersIcon = withIcon(Layers);
export const MeasuresIcon = withIcon(Measures);
export const AddCircleIcon = withIcon(AddCircle);
export const MinusCircleIcon = withIcon(MinusCircle);
export const HandIcon = withIcon(Hand);
export const AlertIcon = withIcon(Alert);
export const ConfigIcon = withIcon(Config);
export const SearchIcon = withIcon(Search);
export const MapLayersIcon = withIcon(MapLayers);
export const WaterSurfaceIcon = withIcon(WaterSurface);
export const WaveIcon = withIcon(Wave);
export const RadarIcon = withIcon(Radar);
export const SatelliteIcon = withIcon(Satellite);
export const WidgetsIcon = withIcon(Widgets);
export const TriangleIcon = withIcon(Triangle);
export const ImageErrorIcon = withIcon(ImageError);
export const LoaderIcon = withIcon(Loader);
export const Loader2Icon = withIcon(Loader2);
export const CheckIcon = withIcon(Check);
export const ThermometerIcon = withIcon(Thermometer);
export const GlobeIcon = withIcon(Earth);
export const RulerIcon = withIcon(RulerDimensionLine);
export const ClockIcon = withIcon(ClockFading);
export const OptionsIcon = withIcon(Options);
export const GlobeFilledIcon = withIcon(GlobeFilled);
export const ParticlesIcon = withIcon(Particles);
export const SizeIcon = withIcon(Maximize2);
export const LengthIcon = withIcon(Ruler);
export const SpeedIcon = withIcon(Gauge);
export const BoundariesIcon = withIcon(Globe);
export const IsobathsIcon = withIcon(Isobaths);
export const ZoomResetIcon = withIcon(ZoomReset);
export const PlusIcon = withIcon(Plus);
export const MinusIcon = withIcon(Minus);
export const RenewIcon = withIcon(Renew);
export const FullScreenIcon = withIcon(FullScreen);
export const CloseFullScreenIcon = withIcon(CloseFullScreen);
export const CalendarIcon = withIcon(Calendar);
export const ArrowRightIcon = withIcon(ArrowRight);
export const MapPinIcon = withIcon(MapPin);

export const icons = {
  ThermometerIcon,
  CloseIcon,
  MenuIcon,
  ArrowDownIcon: ArrowIcon,
  DragIndicatorIcon,
  MapsIcon,
  LayersIcon,
  MeasuresIcon,
  AddCircleIcon,
  MinusCircleIcon,
  HandIcon,
  AlertIcon,
  ConfigIcon,
  SearchIcon,
  MapLayersIcon,
  WaterSurfaceIcon,
  WaveIcon,
  RadarIcon,
  SatelliteIcon,
  WidgetsIcon,
  TriangleIcon,
  ImageErrorIcon,
  LoaderIcon,
  Loader2Icon,
  CheckIcon,
  DownloadIcon,
  CalendarIcon,
  GlobeIcon,
  RulerIcon,
  ClockIcon,
};

export * from './withIcon';
export * from './IconTable';

/**
 * The PowerShell command to change all svg's fill to 'currentColor':
 * Get-ChildItem -Recurse -Filter *.svg | ForEach-Object {
    (Get-Content $_.FullName) -replace 'fill="[^"]*"', 'fill="currentColor"' | Set-Content $_.FullName
}
 
Mac/Linux command:
find ./src/icons -type f -name "*.svg" -exec sed -i '' 's/fill="[^"]*"/fill="currentColor"/g' {} +
*/
