import { describe, expect, it } from 'vitest';
import { getScaleBar, niceDistanceMeters } from './getScaleBar';

describe('getScaleBar', () => {
  it('picks the largest round distance that fits', () => {
    expect(getScaleBar(5, 120)).toEqual({ label: '500m', widthPx: 100 });
  });

  it('uses km for 1000m and above', () => {
    expect(getScaleBar(20, 120)).toEqual({ label: '2km', widthPx: 100 });
  });
});

describe('niceDistanceMeters', () => {
  it('returns the largest round distance not above the max', () => {
    expect(niceDistanceMeters(740)).toBe(500);
    expect(niceDistanceMeters(260000)).toBe(250000);
  });

  it('falls back to the smallest distance when the max is below it', () => {
    expect(niceDistanceMeters(0.2)).toBe(1);
  });
});
