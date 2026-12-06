import { useState } from 'react';
import type { IconProps } from '../Icons';
import { CloseIcon } from '../Icons';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';
import { cn } from '@/utils';
import { setDistanceMeasurementEnabled, useMapUIStore } from '@/store';
import { OptionsSection } from './OptionsSection';
import { MapsSection } from './MapsSection';
import { TimezoneSection } from './TimezoneSection';
import { PANEL_TITLE_CLASS } from './styles';

// Items that open a panel next to the toolbar.
type PanelLabel = 'Options' | 'Maps' | 'Timezone';
// Items that toggle a map tool directly.
type ToggleLabel = 'Measure distance';

export type Label = PanelLabel | ToggleLabel;

export type MenuItem = {
  icon: React.FC<IconProps>;
  label: Label;
  fn?: () => void;
};

export type FeaturesMenuProps = {
  features: MenuItem[];
  className?: string;
  iconSize?: IconProps['size'];
};

const PANELS: Record<PanelLabel, { title: string; Content: React.FC }> = {
  Options: { title: 'Map Options', Content: OptionsSection },
  Maps: { title: 'Map Base Layers', Content: MapsSection },
  Timezone: { title: 'Timezone', Content: TimezoneSection },
};

const PANEL_ID = 'features-menu-panel';
const PANEL_TITLE_ID = 'features-menu-panel-title';

function isPanelLabel(label: Label): label is PanelLabel {
  return label in PANELS;
}

export function FeaturesMenu({ features, className, iconSize = 'xl' }: FeaturesMenuProps) {
  const [activePanel, setActivePanel] = useState<PanelLabel>();
  const distanceMeasurementEnabled = useMapUIStore(s => s.distanceMeasurementEnabled);

  const toggles: Record<ToggleLabel, { active: boolean; toggle: () => void }> = {
    'Measure distance': {
      active: distanceMeasurementEnabled,
      toggle: () => setDistanceMeasurementEnabled(!distanceMeasurementEnabled),
    },
  };

  // Clicking the open panel's item again closes it.
  const handleItemClick = (label: Label, fn?: () => void) => () => {
    if (isPanelLabel(label)) {
      setActivePanel(prev => (prev === label ? undefined : label));
    } else {
      toggles[label].toggle();
    }
    fn?.();
  };

  const panel = activePanel && PANELS[activePanel];

  return (
    <aside
      className={cn('flex items-start gap-2', className)}
      aria-label="Map features configuration menu"
    >
      {panel && (
        <div
          id={PANEL_ID}
          role="dialog"
          aria-labelledby={PANEL_TITLE_ID}
          className="w-64 md:w-72 bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <header className="relative flex items-center justify-center h-11 px-10 bg-primary-soft">
            <h2 id={PANEL_TITLE_ID} className={cn(PANEL_TITLE_CLASS, 'truncate')}>
              {panel.title}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setActivePanel(undefined)}
              aria-label={`Close ${panel.title}`}
              className="absolute right-2 p-1 rounded-full hover:bg-white/50"
            >
              <CloseIcon color="ink-muted" size="lg" aria-hidden="true" />
            </Button>
          </header>
          <div className="max-h-[70vh] overflow-y-auto">
            <panel.Content />
          </div>
        </div>
      )}

      <ul
        className="flex flex-col gap-1 py-1 px-0.5 bg-white rounded-lg shadow-lg outline-none"
        role="menu"
        aria-orientation="vertical"
        tabIndex={0}
      >
        {features.map(({ icon: Icon, label, fn }) => {
          const isPanel = isPanelLabel(label);
          const isActive = isPanel ? activePanel === label : toggles[label].active;
          const a11yProps = isPanel
            ? {
                role: 'menuitem',
                'aria-expanded': isActive,
                'aria-controls': isActive ? PANEL_ID : undefined,
              }
            : { role: 'menuitemcheckbox', 'aria-checked': isActive };

          return (
            <li key={label} role="none">
              <Tooltip
                content={isPanel ? PANELS[label].title : label}
                side="left"
                disabled={isActive}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleItemClick(label, fn)}
                  aria-label={label}
                  {...a11yProps}
                  className={cn(
                    'p-2 rounded-md transition-colors',
                    isActive ? 'bg-primary hover:opacity-100' : 'hover:bg-surface-muted',
                  )}
                >
                  <Icon size={iconSize} color={isActive ? 'white' : 'ink'} aria-hidden="true" />
                </Button>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
