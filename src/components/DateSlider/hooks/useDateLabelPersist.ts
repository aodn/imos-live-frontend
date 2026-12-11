import { TIMING } from '../constants';
import { useState, useRef, useEffect } from 'react';

/**
 * Custom hook to manage the persistence of the date label display, date label will
 * appear for a short duration when triggered unless immediateDisappear is true.
 * This only applies when handleLabelPersistent is false.
 * @param handleLabelPersistent
 * @param immediateDisappear
 * @param label
 * @param duration ms the label stays after a change; 0 never shows it
 * @returns { showDateLabel: boolean }
 */
export const useDateLabelPersist = (
  immediateDisappear: boolean,
  label: string | undefined,
  handleLabelPersistent: boolean,
  duration: number = TIMING.LABEL_PERSISTENCE,
) => {
  const [showDateLabel, setShowDateLabel] = useState(false);
  const enableTimeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);
  const disableTimeoutId = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (handleLabelPersistent) return;

    if (immediateDisappear) {
      setShowDateLabel(false);
      if (disableTimeoutId.current) clearTimeout(disableTimeoutId.current);
      if (enableTimeoutId.current) clearTimeout(enableTimeoutId.current);
      return;
    }
  }, [immediateDisappear, handleLabelPersistent]);

  const prevLabel = useRef<string | undefined | null>(null); // null = first run
  // Reset on simulated unmount so StrictMode's effect re-run still counts as a change
  useEffect(() => {
    return () => {
      prevLabel.current = null;
    };
  }, []);

  useEffect(() => {
    const labelChanged = prevLabel.current !== label;
    prevLabel.current = label;
    if (handleLabelPersistent) return;

    if (labelChanged && label !== undefined && duration > 0) {
      enableTimeoutId.current = setTimeout(() => {
        setShowDateLabel(true);
      }, 100);

      disableTimeoutId.current = setTimeout(() => {
        setShowDateLabel(false);
      }, duration);
    } else {
      setShowDateLabel(false);
    }
    return () => {
      setShowDateLabel(false);
      if (disableTimeoutId.current) clearTimeout(disableTimeoutId.current);
      if (enableTimeoutId.current) clearTimeout(enableTimeoutId.current);
    };
  }, [label, handleLabelPersistent, duration]);
  return { showDateLabel };
};
