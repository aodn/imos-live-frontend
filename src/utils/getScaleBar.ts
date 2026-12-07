const NICE_METERS = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 250000,
  500000, 1000000, 2000000, 5000000,
];

/** Largest round distance (in meters) that is <= maxMeters. Falls back to the smallest one. */
export function niceDistanceMeters(maxMeters: number): number {
  return NICE_METERS.filter(m => m <= maxMeters).at(-1) ?? NICE_METERS[0];
}

/** Picks the largest round distance that fits in maxWidthPx and returns its label and bar width. */
export function getScaleBar(metersPerPixel: number, maxWidthPx: number) {
  const meters = niceDistanceMeters(metersPerPixel * maxWidthPx);
  const label = meters >= 1000 ? `${meters / 1000}km` : `${meters}m`;
  return { label, widthPx: meters / metersPerPixel };
}
