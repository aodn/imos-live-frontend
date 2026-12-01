import { TriangleIcon } from '../Icons';
import { CollapseToggle } from './CollapseToggle';
import { DateSelectionPanel } from './DateSelectionPanel';
import { TimeUnitSelector } from './TimeUnitSelector';
import { clearJumpToDate, setDate, useMapUIStore } from '@/store';
import { memo, useCallback, useEffect, useRef } from 'react';
import { useDateSliderDates, useHasInitialQueryParam } from '@/hooks';
import {
  DateSlider,
  useDateSliderStore,
  type SliderExposedMethod,
  type PointValue,
  type SelectionResult,
} from '../DateSlider';
import { cn, naiveToDateOnly } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { metaDataManifestQueryOptions, pickDateByTimezone } from '@/api';
import { PRODUCT } from '@/constants';
import { useShallow } from 'zustand/shallow';
import { dateFormat, renderDateLabel } from './renderProps';

type DateSelectionBarProps = {
  className?: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
};

export const DateSelectionBar = memo(function DateSelectionBar({
  className,
  collapsed,
  onToggleCollapsed,
}: DateSelectionBarProps) {
  const { date, startDate, endDate } = useDateSliderDates(); //naive (timezone-free) date strings throughout.
  const isDateInQueryParams = useHasInitialQueryParam('date');
  const { jumpTrigger, jumpDate, timezone } = useMapUIStore(
    useShallow(s => ({
      jumpTrigger: s.jumpToDate?.trigger,
      jumpDate: s.jumpToDate?.date,
      timezone: s.timezone,
    })),
  );
  const imperativeHandlerRef = useRef<SliderExposedMethod>(null);
  const sliderStore = useDateSliderStore('day');

  const { data: latestDate } = useQuery({
    ...metaDataManifestQueryOptions(),
    select: data => {
      const latest = data.products
        .find(p => p.id === PRODUCT.GSLA_OCEAN_GEOSTROPHIC_CURRENT)
        ?.available_dates.at(-1);
      return latest && pickDateByTimezone(latest, timezone);
    },
    enabled: !isDateInQueryParams, //if date already selected, stop.
    retry: false,
  });

  useEffect(() => {
    //set date to latest available date when user has not selected date. Initial visit website.
    if (!latestDate || isDateInQueryParams) return;
    imperativeHandlerRef.current?.setDateTime(latestDate);
  }, [latestDate, isDateInQueryParams]);

  useEffect(() => {
    //user click on to latest available date button in LayerCard to latest available date.
    if (!jumpDate || !jumpTrigger) return;
    imperativeHandlerRef.current?.setDateTime(jumpDate);
    clearJumpToDate();
  }, [jumpTrigger, jumpDate]);

  const handleSelect = useCallback((v: SelectionResult) => {
    setDate(naiveToDateOnly((v as PointValue).point));
  }, []);

  return (
    <div className="relative w-fit md:w-full">
      {/* Collapsed: small button at the left that brings the bar back */}
      {collapsed && (
        <CollapseToggle
          collapsed
          onToggle={onToggleCollapsed}
          className="flex absolute bottom-0 -left-2 pointer-events-auto h-11 self-auto rounded-l-none"
        />
      )}
      {/* Bar stays mounted when collapsed so the slider keeps its state; it shrinks to the left */}
      <div
        inert={collapsed} // removes it from tab order and the accessibility tree
        className={cn(
          'flex gap-2 p-1 frosted rounded-2xl origin-left transition-[transform,opacity] duration-300 ease-in-out',
          collapsed && 'scale-x-0 opacity-0 pointer-events-none',
          className,
        )}
      >
        <DateSelectionPanel
          store={sliderStore}
          sliderRef={imperativeHandlerRef}
          fallbackDate={date}
          min={startDate}
          max={endDate}
        />

        {/* Slider track and the time unit selector (desktop only) */}
        <div className="hidden md:flex min-w-0 gap-2 flex-1">
          <div className="flex-1 min-w-0">
            <DateSlider
              imperativeRef={imperativeHandlerRef}
              stateStore={sliderStore}
              mode="point"
              min={startDate}
              max={endDate}
              value={{
                point: date,
              }}
              initialTimeUnit="day"
              dateFormat={dateFormat}
              icons={{
                point: (
                  <TriangleIcon
                    size="base"
                    color="white"
                    className="stroke-ink drop-shadow"
                    strokeWidth={70}
                    strokeLinejoin="round"
                  />
                ),
              }}
              classNames={{
                sliderContainer: 'rounded-none',
                trackActive: 'hidden',
                trackInactive: 'top-0 h-3 bg-sky-500/90 border-t-2 border-ink/70',
                handlePoint: 'top-0',
                scaleMark: 'bg-ink/70',
                scaleLabel:
                  'normal-case shadow-none text-ink-muted text-xs font-medium -translate-x-1/2',
                cursorLine: 'bg-primary/60',
              }}
              onChange={handleSelect}
              layout={{
                width: 'fill',
                height: 44,
                scaleUnitConfig: {
                  gap: 12,
                  width: { short: 1, medium: 1, long: 2 },
                  height: { short: 8, medium: 16, long: 16 },
                },
                showEndLabel: false,
                trackPaddingX: 24,
                dateLabelEnabled: true,
              }}
              behavior={{
                scrollable: true,
                handleLabelDisabled: false,
                handleLabelVisibleOnInteraction: true,
                handleLabelPersistDuration: 0,
                resizeObservationEnabled: !collapsed,
              }}
              renderProps={{
                renderDateLabel,
              }}
            />
          </div>

          {/* Right cap — time unit selector */}
          <TimeUnitSelector store={sliderStore} sliderRef={imperativeHandlerRef} />
        </div>
        <CollapseToggle
          collapsed={false}
          onToggle={onToggleCollapsed}
          className="hidden md:block"
        />
      </div>
    </div>
  );
});
