import type { ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '@/utils';

type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
type TooltipAlign = 'start' | 'center' | 'end';

type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
  side?: TooltipSide;
  // Use `end`/`start` near a screen edge so the tooltip doesn't overflow. Ignored for `left`/`right`.
  align?: TooltipAlign;
  className?: string;
  contentClassName?: string;
  // When true, the tooltip is never shown.
  disabled?: boolean;
  // Forces the tooltip visible (e.g. after a touch, where hover doesn't apply).
  open?: boolean;
};

const SIDE_CLASSES: Record<TooltipSide, string> = {
  top: 'bottom-full mb-1.5',
  bottom: 'top-full mt-1.5',
  left: 'right-full mr-1.5 top-1/2 -translate-y-1/2',
  right: 'left-full ml-1.5 top-1/2 -translate-y-1/2',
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
  disabled = false,
  open = false,
}: TooltipProps) {
  const id = useId();

  if (disabled) {
    return <span className={cn('relative inline-flex', className)}>{children}</span>;
  }

  return (
    <span className={cn('group relative inline-flex', className)} aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-20 w-max max-w-60 rounded-md bg-ink px-2 py-1 text-xs text-white shadow-md',
          'transition-[opacity,visibility] duration-150',
          open
            ? 'visible opacity-100'
            : [
                'invisible opacity-0',
                'group-hover:visible group-hover:opacity-100 group-hover:delay-200',
                'group-focus-within:visible group-focus-within:opacity-100',
              ],
          SIDE_CLASSES[side],
          (side === 'top' || side === 'bottom') && ALIGN_CLASSES[align],
          contentClassName,
        )}
      >
        {content}
      </span>
    </span>
  );
}
