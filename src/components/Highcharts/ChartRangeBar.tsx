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
          <button
            key={button.text}
            type="button"
            aria-pressed={index === activeIndex}
            data-testid="range-button"
            onClick={() => onSelect(index)}
            className={cn(
              'min-w-9 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
              index === activeIndex
                ? 'bg-primary text-white'
                : 'text-ink-muted hover:bg-primary hover:text-white',
            )}
          >
            {button.text}
          </button>
        ))}
      </div>
    </div>
  );
}
