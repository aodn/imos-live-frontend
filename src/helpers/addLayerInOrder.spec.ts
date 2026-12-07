import { describe, expect, it, vi } from 'vitest';
import type { Map } from 'mapbox-gl';
import {
  ISOBATH_LINE_LAYER_ID,
  LAYERS_ORDER,
  MEASURE_LINES_LAYER_ID,
  MEASURE_POINTS_LAYER_ID,
  SITE_CLUSTER_LABEL_LAYER_ID,
  SITE_CLUSTER_LAYER_ID,
  UNCLUSTERED_WAVE_BUOYS_LAYER_ID,
} from '@/constants';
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
      [SITE_CLUSTER_LAYER_ID, MEASURE_LINES_LAYER_ID],
    );
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledWith('country-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('settlement-major-label', SITE_CLUSTER_LAYER_ID);
    expect(moveLayer.mock.calls.map(c => c[0]).slice(-2)).toEqual([
      'country-label',
      'settlement-major-label',
    ]);
  });

  it('falls back to the first existing measure layer when no site layer exists', () => {
    const { map, moveLayer } = createMap(
      [{ id: 'country-label', type: 'symbol' }],
      [MEASURE_POINTS_LAYER_ID],
    );
    restackLayers(map);
    expect(moveLayer).toHaveBeenCalledWith('country-label', MEASURE_POINTS_LAYER_ID);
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
      [MEASURE_LINES_LAYER_ID],
    );
    restackLayers(map);
    const moved = moveLayer.mock.calls.map(c => c[0]);
    expect(moved).not.toContain('water');
    expect(moveLayer).toHaveBeenCalledWith('water-point-label', MEASURE_LINES_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('water-line-label', MEASURE_LINES_LAYER_ID);
    expect(moveLayer).toHaveBeenCalledWith('country-label', MEASURE_LINES_LAYER_ID);
    expect(moveLayer).not.toHaveBeenCalledWith(appLabel, expect.anything());
  });

  it('ends with basemap labels above data layers and below every site and measure layer', () => {
    // Stateful stack, bottom to top. Mimics mapbox moveLayer(id, beforeId).
    const stack = [
      'country-label',
      'water',
      ISOBATH_LINE_LAYER_ID,
      UNCLUSTERED_WAVE_BUOYS_LAYER_ID,
      MEASURE_POINTS_LAYER_ID,
      SITE_CLUSTER_LABEL_LAYER_ID,
      SITE_CLUSTER_LAYER_ID,
      MEASURE_LINES_LAYER_ID,
      'settlement-major-label',
    ];
    const map = {
      getLayer: (id: string) => (stack.includes(id) ? {} : undefined),
      getStyle: () => ({
        layers: stack.map(id => ({ id, type: id.endsWith('label') ? 'symbol' : 'other' })),
      }),
      moveLayer: (id: string, beforeId?: string) => {
        stack.splice(stack.indexOf(id), 1);
        stack.splice(beforeId ? stack.indexOf(beforeId) : stack.length, 0, id);
      },
    } as unknown as Map;

    restackLayers(map);

    const pos = (id: string) => stack.indexOf(id);
    const siteBottom = pos(SITE_CLUSTER_LAYER_ID);
    ['country-label', 'settlement-major-label'].forEach(label => {
      expect(pos(label)).toBeGreaterThan(pos(ISOBATH_LINE_LAYER_ID));
      expect(pos(label)).toBeLessThan(siteBottom);
      expect(pos(label)).toBeLessThan(pos(UNCLUSTERED_WAVE_BUOYS_LAYER_ID));
    });
    expect(pos(MEASURE_POINTS_LAYER_ID)).toBeGreaterThan(pos(MEASURE_LINES_LAYER_ID));
  });
});
