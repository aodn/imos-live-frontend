import type { ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '@/utils';

type TooltipSide = 'top' | 'bottom';
type TooltipAlign = 'start' | 'center' | 'end';

type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
  side?: TooltipSide;
  // Use `end`/`start` near a screen edge so the tooltip doesn't overflow
  align?: TooltipAlign;
  className?: string;
  contentClassName?: string;
};

const SIDE_CLASSES: Record<TooltipSide, string> = {
  top: 'bottom-full mb-1.5',
  bottom: 'top-full mt-1.5',
};

const ALIGN_CLASSES: Record<TooltipAlign, string> = {
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
};

// Shows `content` on hover or keyboard focus of `children`. CSS-only, no portal.
export function Tooltip({
  content,
  children,
  side = 'bottom',
  align = 'center',
  className,
  contentClassName,
}: TooltipProps) {
  const id = useId();

  return (
    <span className={cn('group relative inline-flex', className)} aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-20 w-max max-w-60 rounded-md bg-ink px-2 py-1 text-xs text-white shadow-md',
          'invisible opacity-0 transition-[opacity,visibility] duration-150',
          'group-hover:visible group-hover:opacity-100 group-hover:delay-200',
          'group-focus-within:visible group-focus-within:opacity-100',
          SIDE_CLASSES[side],
          ALIGN_CLASSES[align],
          contentClassName,
        )}
      >
        {content}
      </span>
    </span>
  );
}
