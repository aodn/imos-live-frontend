import { describe, expect, it, vi } from 'vitest';
import type { Map } from 'mapbox-gl';
import { LAYERS_ORDER, SITE_CLUSTER_LAYER_ID, UNCLUSTERED_WAVE_BUOYS_LAYER_ID } from '@/constants';
import { restackLayers } from './addLayerInOrder';

type StyleLayer = { id: string; type: string };

// Fake map that records moveLayer calls. `present` = ids getLayer finds.
function createMap(styleLayers: StyleLayer[], present: string[]) {
  const moveLayer = vi.fn();
  const map = {
    getLayer: (id: string) => (present.includes(id) ? {} : undefined),
    getStyle: () => ({ layers: styleLayers }),
    moveLayer,
  } as unknown as Map;
  return { map, moveLayer };
}

describe('restackLayers', () => {
  it('moves app layers to the top in LAYERS_ORDER', () => {
    const { map, moveLayer } = createMap([], [SITE_CLUSTER_LAYER_ID]);
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledTimes(1);
    expect(moveLayer).toHaveBeenCalledWith(SITE_CLUSTER_LAYER_ID);
  });

  it('lifts basemap symbol layers below the first site layer, keeping style order', () => {
    const { map, moveLayer } = createMap(
      [
        { id: 'country-label', type: 'symbol' },
        { id: 'settlement-major-label', type: 'symbol' },
      ],
      [SITE_CLUSTER_LAYER_ID, UNCLUSTERED_WAVE_BUOYS_LAYER_ID],
    );
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledWith('country-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('settlement-major-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer.mock.calls.map(c => c[0]).slice(-2)).toEqual([
      'country-label',
      'settlement-major-label',
    ]);
  });

  it('anchors below the first existing site-or-later layer when the cluster layer is absent', () => {
    const { map, moveLayer } = createMap(
      [{ id: 'country-label', type: 'symbol' }],
      [UNCLUSTERED_WAVE_BUOYS_LAYER_ID],
    );
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledWith('country-label', UNCLUSTERED_WAVE_BUOYS_LAYER_ID);
  });

  it('moves labels to the top when no anchor layer exists', () => {
    const { map, moveLayer } = createMap([{ id: 'country-label', type: 'symbol' }], []);
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledWith('country-label', undefined);
  });

  it('skips non-symbol layers and app-owned symbol layers, and lifts ocean/sea labels', () => {
    const appLabel = LAYERS_ORDER.find(id => id.includes('label'))!;
    const { map, moveLayer } = createMap(
      [
        { id: 'water', type: 'fill' },
        { id: appLabel, type: 'symbol' },
        { id: 'water-point-label', type: 'symbol' },
        { id: 'water-line-label', type: 'symbol' },
        { id: 'country-label', type: 'symbol' },
      ],
      [SITE_CLUSTER_LAYER_ID],
    );
    restackLayers(map);
    const moved = moveLayer.mock.calls.map(c => c[0]);
    expect(moved).not.toContain('water');
    expect(moveLayer).toHaveBeenCalledWith('water-point-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('water-line-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('country-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer).not.toHaveBeenCalledWith(appLabel, expect.anything());
  });
});
