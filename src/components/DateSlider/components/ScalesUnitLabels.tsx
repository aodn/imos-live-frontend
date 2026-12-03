import { memo, useCallback, useMemo } from 'react';
import type { ScalesUnitLabelsProps, TimeLabel } from '../type';
import { cn, formatDate } from '../utils';

export const ScalesUnitLabels = memo(function ScalesUnitLabels({
  scales,
  trackWidth,
  minDistance = 40,
  withEndLabel = true,
  classNames,
  dateFormat,
  locale,
  timeUnit,
}: ScalesUnitLabelsProps) {
  const getVisibleScaleLabels = useCallback((): TimeLabel[] => {
    if (!scales.length || !scales.length) return [];
    const visible: TimeLabel[] = [];
    const firstHidden = scales[0].date.getTime() < scales[0].date.getTime();

    let lastPos = -Infinity;

    for (let i = 0; i < scales.length; i++) {
      const label = scales[i];
      // Skip scales whose format yields no text, so they don't take label slots
      if (!formatDate({ date: label.date, format: dateFormat, locale, variant: 'scale', timeUnit }))
        continue;
      const pos = i === 0 && firstHidden ? 0 : label.position;
      // Skip duplicate dates (e.g. the synthetic end entry repeating Jan 1 in month view)
      if (visible.length && visible[visible.length - 1].date.getTime() === label.date.getTime())
        continue;

      if (((pos - lastPos) / 100) * trackWidth >= minDistance) {
        visible.push({ ...label, position: pos });
        lastPos = pos;
      } else if (visible.length > 0) {
        visible[visible.length - 1] = { ...label, position: pos };
        lastPos = pos;
      }
    }

    if (withEndLabel || !visible.length) return visible;
    // Only drop the last label when it sits at the track's end
    const endPos = visible[visible.length - 1].position;
    return ((100 - endPos) / 100) * trackWidth < minDistance ? visible.slice(0, -1) : visible;
  }, [scales, trackWidth, minDistance, withEndLabel, dateFormat, locale, timeUnit]);

  const visibleScaleLabels = useMemo(() => getVisibleScaleLabels(), [getVisibleScaleLabels]);

  return (
    <>
      {visibleScaleLabels.map(({ date, position }, index) => (
        <span
          key={`${date.getTime()}-${index}`}
          className={cn(
            'bottom-0 whitespace-nowrap text-center text-xs font-medium text-ink shadow-sm absolute uppercase',
            classNames?.scaleLabel,
          )}
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          {formatDate({
            date,
            format: dateFormat,
            locale,
            variant: 'scale',
            timeUnit,
          })}
        </span>
      ))}
    </>
  );
});

ScalesUnitLabels.displayName = 'TimeUnitLabels';
