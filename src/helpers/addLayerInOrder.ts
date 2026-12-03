import { BASEMAP_WATER_LABEL_LAYER_IDS, LAYERS_ORDER, SITE_CLUSTER_LAYER_ID } from '@/constants';
import type {
  ParticlesAtlasLayerInterface,
  HeatmapAtlasLayerInterface,
} from '@/AtlasRenderingSystem';
import type { Layer } from 'mapbox-gl';

// Stacks app layers per LAYERS_ORDER, then lifts basemap labels above the raster layers.
export function restackLayers(map: mapboxgl.Map) {
  LAYERS_ORDER.forEach(id => {
    if (map.getLayer(id)) map.moveLayer(id);
  });

  // Basemap labels = symbol layers the app doesn't own, except ocean/sea labels.
  // They stay below the site/measure layers.
  const ordered: readonly string[] = LAYERS_ORDER;
  const waterLabels: readonly string[] = BASEMAP_WATER_LABEL_LAYER_IDS;
  const labelIds = (map.getStyle()?.layers ?? [])
    .filter(l => l.type === 'symbol' && !ordered.includes(l.id) && !waterLabels.includes(l.id))
    .map(l => l.id);
  const beforeId = ordered
    .slice(ordered.indexOf(SITE_CLUSTER_LAYER_ID))
    .find(id => map.getLayer(id));

  labelIds.forEach(id => map.moveLayer(id, beforeId));
}

export function addLayerInOrder(
  map: React.RefObject<mapboxgl.Map | null>,
  layer: Layer | ParticlesAtlasLayerInterface | HeatmapAtlasLayerInterface | null,
) {
  if (!layer || !map.current) return;

  if (!map.current.getLayer(layer.id)) {
    map.current.addLayer(layer);
  }

  restackLayers(map.current);
}
