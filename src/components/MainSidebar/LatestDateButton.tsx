import dayjs from 'dayjs';
import type { ProductType } from '@/constants';
import { TIMEZONE_LABELS } from '@/constants';
import { naiveToDateOnly } from '@/utils';
import { useMapUIStore } from '@/store';
import { useLatestDate } from '@/hooks';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';

export function LatestDateButton({ product }: { product: ProductType }) {
  const { date, isLoading, jumpToLatest, timezone } = useLatestDate(product);
  const selectedDate = useMapUIStore(s => s.date);
  // The store keeps day granularity only
  const isLatestSelected = !!date && naiveToDateOnly(date) === naiveToDateOnly(selectedDate);
  // date is already in the selected timezone
  const tooltip = date && `${dayjs(date).format('D MMM YYYY')} (${TIMEZONE_LABELS[timezone]})`;
  return (
    // side="top": the card's overflow-hidden would clip a tooltip below the last row
    <Tooltip content={tooltip} side="top" align="start" disabled={!date} className="relative z-10">
      <Button
        variant="secondary"
        isActive={isLatestSelected}
        onClick={jumpToLatest}
        disabled={isLoading || !date}
        className="text-btn-mobile md:text-btn w-fit"
      >
        Latest date
      </Button>
    </Tooltip>
  );
}
