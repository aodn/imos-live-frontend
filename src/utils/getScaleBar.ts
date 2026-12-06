const NICE_METERS = [
  1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000,
  1000000, 2000000,
];

/** Picks the largest round distance that fits in maxWidthPx and returns its label and bar width. */
export function getScaleBar(metersPerPixel: number, maxWidthPx: number) {
  const maxMeters = metersPerPixel * maxWidthPx;
  const meters = NICE_METERS.filter(m => m <= maxMeters).at(-1) ?? NICE_METERS[0];
  const label = meters >= 1000 ? `${meters / 1000}km` : `${meters}m`;
  return { label, widthPx: meters / metersPerPixel };
}
