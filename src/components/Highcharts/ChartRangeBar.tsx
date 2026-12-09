import { Button } from '@/components/Button';
import { cn } from '@/utils';

type ChartRangeBarProps = {
  // e.g. "26 Nov – 9 Dec 2026".
  rangeLabel: string | null;
  buttons: { text: string }[];
  // Index of the active button, or -1 when the range was set by dragging the navigator.
  activeIndex: number;
  onSelect: (index: number) => void;
  className?: string;
};

// Visible range on the left, range buttons on the right, above a site chart.
export function ChartRangeBar({
  rangeLabel,
  buttons,
  activeIndex,
  onSelect,
  className,
}: ChartRangeBarProps) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-2', className)}>
      <p className="text-xs text-ink-muted" data-testid="chart-range-label">
        {rangeLabel}
      </p>
      <div
        role="group"
        aria-label="Time range"
        className="inline-flex gap-0.5 rounded-xl bg-surface-muted p-1"
      >
        {buttons.map((button, index) => (
          <Button
            key={button.text}
            type="button"
            variant="ghost"
            size="sm"
            isActive={index === activeIndex}
            aria-pressed={index === activeIndex}
            data-testid="range-button"
            onClick={() => onSelect(index)}
            // Primary background when selected or hovered.
            className={cn(
              'h-7 min-w-9 rounded-lg px-2.5 text-xs font-semibold hover:bg-primary hover:text-white',
              index !== activeIndex && 'text-ink-muted',
            )}
          >
            {button.text}
          </Button>
        ))}
      </div>
    </div>
  );
}
