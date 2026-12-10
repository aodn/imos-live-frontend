import { Skeleton } from '@/components/Skeleton';
import { cn } from '@/utils';

type SiteChartSkeletonProps = {
  // Status text under the animated wave, e.g. "Loading wave data…".
  label?: string;
  // Number of placeholder stat cards.
  cards?: number;
  className?: string;
};

// Wave outline (pathLength=1) that the animated highlight travels along.
const WAVE_PATH =
  'M0 60 C 40 20, 80 20, 120 60 S 200 100, 240 60 S 320 20, 360 60 S 440 100, 480 60';

function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-8 w-20" />
      <Skeleton className="mt-2 h-3 w-32" />
    </div>
  );
}

// Loading placeholder that mirrors the buoy/mooring chart layout (stat cards + chart card).
export function SiteChartSkeleton({
  label = 'Loading data…',
  cards = 2,
  className,
}: SiteChartSkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      data-testid="site-chart-skeleton"
      className={cn('flex w-full flex-col gap-4', className)}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        {Array.from({ length: cards }, (_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-2 shadow-sm md:p-4">
        <div className="flex gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-7 w-12 rounded-full" />
          ))}
        </div>
        <div className="relative h-[420px] overflow-hidden rounded-xl">
          <Skeleton fill className="absolute inset-0" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <svg
              viewBox="0 0 480 120"
              className="w-64 max-w-[70%]"
              fill="none"
              strokeLinecap="round"
              aria-hidden
            >
              <path d={WAVE_PATH} pathLength={1} className="stroke-primary/15" strokeWidth={6} />
              <path
                d={WAVE_PATH}
                pathLength={1}
                className="animate-[wave-travel_1.8s_linear_infinite] stroke-primary motion-reduce:animate-none"
                strokeWidth={6}
                strokeDasharray="0.25 0.75"
              />
            </svg>
            <p className="animate-pulse text-sm font-medium text-ink-muted motion-reduce:animate-none">
              {label}
            </p>
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
