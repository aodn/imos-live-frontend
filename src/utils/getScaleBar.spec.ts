import { describe, expect, it } from 'vitest';
import { getScaleBar } from './getScaleBar';

describe('getScaleBar', () => {
  it('picks the largest round distance that fits', () => {
    expect(getScaleBar(5, 120)).toEqual({ label: '500m', widthPx: 100 });
  });

  it('uses km for 1000m and above', () => {
    expect(getScaleBar(20, 120)).toEqual({ label: '2km', widthPx: 100 });
  });
});
