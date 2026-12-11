import { THEME_COLORS } from '@/constants/theme';
import { useMapUIStore } from '@/store';
import { formatReadingTime } from '../utils/siteReading';

export type ObservationField = {
  timeStamp: string | number | undefined;
  label: string | undefined;
  value: string | number | undefined;
  unit: string | undefined;
  // Matches the field's line on the chart; a neutral dot when absent.
  color?: string;
};

export type ObservationData = ObservationField[];

type StatCardProps = {
  label: string | undefined;
  value: string | number | undefined;
  unit?: string;
  caption?: string;
  // Coloured dot matching a chart line.
  color?: string;
};

function StatCard({ label, value, unit, caption, color }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold text-ink">
        <span
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: color ?? THEME_COLORS.primarySoft }}
        />
        <span data-testid="latest-observation-label" className="first-letter:uppercase">
          {label}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1 text-ink">
        <span data-testid="latest-observation-value" className="text-3xl font-bold">
          {value}
        </span>
        {unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>
      {caption && (
        <p data-testid="latest-observation-cell-timestamp" className="mt-1 text-xs text-ink-muted">
          {caption}
        </p>
      )}
    </div>
  );
}

// Latest reading per variable, one card each. Shared by the buoy and mooring charts, which
// build their own observation data.
export function ObservationPanel({ observationData }: { observationData: ObservationData }) {
  const timezone = useMapUIStore(s => s.timezone);

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
      {observationData.map((field, index) => (
        <StatCard
          key={field.label ?? index}
          label={field.label}
          value={field.value}
          unit={field.unit}
          color={field.color}
          caption={field.timeStamp ? formatReadingTime(field.timeStamp, timezone) : undefined}
        />
      ))}
    </div>
  );
}
