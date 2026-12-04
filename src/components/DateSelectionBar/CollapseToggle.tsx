import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '../Button';
import { cn } from '@/utils';

type CollapseToggleProps = {
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
  // Names the thing being collapsed, for the aria-label
  label?: string;
};

export function CollapseToggle({
  collapsed,
  onToggle,
  className,
  label = 'date slider',
}: CollapseToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      aria-label={collapsed ? `Expand ${label}` : `Shrink ${label}`}
      aria-expanded={!collapsed}
      className={cn(
        'bg-white h-11 w-fit self-stretch rounded-xl shadow-md hover:bg-white/80 hover:opacity-100',
        className,
      )}
    >
      {collapsed ? (
        <ChevronsRight className="size-5 text-ink" />
      ) : (
        <ChevronsLeft className="size-5 text-ink" />
      )}
    </Button>
  );
}
