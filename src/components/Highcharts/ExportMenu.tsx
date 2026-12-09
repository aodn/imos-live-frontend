import { Button } from '@/components/Button';
import { Dropdown } from '@/components/Dropdown';
import { MenuIcon } from '@/components/Icons';
import { cn } from '@/utils';

export type ExportFormat = 'downloadPNG' | 'downloadCSV' | 'downloadXLS';

const OPTIONS: { value: ExportFormat; label: string }[] = [
  { value: 'downloadPNG', label: 'Download Image' },
  { value: 'downloadCSV', label: 'Download CSV' },
  { value: 'downloadXLS', label: 'Download Excel' },
];

type ExportMenuProps = {
  onExport: (format: ExportFormat) => void;
  className?: string;
};

// Hamburger menu with the chart's download options.
export function ExportMenu({ onExport, className }: ExportMenuProps) {
  return (
    <Dropdown
      // Never holds a selection; every pick is an action.
      value=""
      options={OPTIONS}
      showSelectedCheck={false}
      // Right-aligned to the button so the menu stays on screen.
      dropdownClassName="left-auto right-0 w-44"
      onChange={value => onExport(value as ExportFormat)}
      renderTrigger={({ toggle, isOpen }) => (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Export chart"
          aria-expanded={isOpen}
          data-testid="chart-export-button"
          onClick={toggle}
          className={cn('size-8', className)}
        >
          <MenuIcon className="text-current" size="lg" />
        </Button>
      )}
    />
  );
}
