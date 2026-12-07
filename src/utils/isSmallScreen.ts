import { BREAKPOINT } from '@/constants/layout';

// Just below BREAKPOINT (covers fractional widths) so it never overlaps Tailwind `md:`
export const SMALL_SCREEN_QUERY = `(max-width: ${BREAKPOINT - 0.02}px)`;

export function isSmallScreen(): boolean {
  return window.matchMedia(SMALL_SCREEN_QUERY).matches;
}
