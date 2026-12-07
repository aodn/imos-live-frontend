import { isSmallScreen as getIsSmallScreen, SMALL_SCREEN_QUERY } from '@/utils/isSmallScreen';
import { useEffect, useState } from 'react';

export function useViewportSize() {
  const [isSmallScreen, setIsSmallScreen] = useState(() =>
    typeof window !== 'undefined' ? getIsSmallScreen() : false,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(SMALL_SCREEN_QUERY);

    const handler = (e: MediaQueryListEvent) => setIsSmallScreen(e.matches);

    mediaQuery.addEventListener('change', handler);

    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return { isSmallScreen };
}
