import { useLayoutEffect, useRef, useState } from 'react';
import type { IconProps } from '../Icons';
import { CloseIcon } from '../Icons';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';
import { cn } from '@/utils';
import { setDistanceMeasurementEnabled, useMapUIStore } from '@/store';
import { OptionsSection } from './OptionsSection';
import { MapsSection } from './MapsSection';
import { TimezoneSection } from './TimezoneSection';
import { DistanceSection } from './DistanceSection';
import { PANEL_TITLE_CLASS } from './styles';

// Items that open a panel next to the toolbar.
type PanelLabel = 'Options' | 'Maps' | 'Timezone' | 'Measure distance';

export type Label = PanelLabel;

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
  'Measure distance': { title: 'Measure distance', Content: DistanceSection },
};

const PANEL_ID = 'features-menu-panel';
const PANEL_TITLE_ID = 'features-menu-panel-title';

export function FeaturesMenu({ features, className, iconSize = 'xl' }: FeaturesMenuProps) {
  const [selectedPanel, setSelectedPanel] = useState<PanelLabel>();
  const distanceMeasurementEnabled = useMapUIStore(s => s.distanceMeasurementEnabled);

  // The measure panel is open exactly while the measure tool is enabled.
  const activePanel = distanceMeasurementEnabled ? 'Measure distance' : selectedPanel;

  const closePanel = () => {
    setSelectedPanel(undefined);
    setDistanceMeasurementEnabled(false);
  };

  // Clicking the open panel's item again closes it; opening one closes the others.
  const handleItemClick = (label: Label, fn?: () => void) => () => {
    if (activePanel === label) {
      closePanel();
    } else {
      setDistanceMeasurementEnabled(label === 'Measure distance');
      setSelectedPanel(label === 'Measure distance' ? undefined : label);
    }
    fn?.();
  };

  const panel = activePanel && PANELS[activePanel];

  // Align the panel's top with the active menu item.
  const itemRefs = useRef<Partial<Record<Label, HTMLLIElement | null>>>({});
  const [panelTop, setPanelTop] = useState(0);
  useLayoutEffect(() => {
    setPanelTop((activePanel && itemRefs.current[activePanel]?.offsetTop) || 0);
  }, [activePanel]);

  return (
    <aside
      className={cn('flex items-start', className)}
      aria-label="Map features configuration menu"
    >
      {panel && (
        <div
          id={PANEL_ID}
          role="dialog"
          aria-labelledby={PANEL_TITLE_ID}
          style={{ top: panelTop }}
          className="absolute right-full mr-2 w-64 md:w-72 bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <header className="relative flex items-center justify-center h-11 px-10 bg-primary-soft">
            <h2 id={PANEL_TITLE_ID} className={cn(PANEL_TITLE_CLASS, 'truncate')}>
              {panel.title}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={closePanel}
              aria-label={`Close ${panel.title}`}
              className="absolute right-2 p-1 rounded-full hover:bg-white/60"
            >
              <CloseIcon className="text-current" size="lg" aria-hidden="true" />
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
          const isActive = activePanel === label;
          return (
            <li
              key={label}
              role="none"
              ref={el => {
                itemRefs.current[label] = el;
              }}
            >
              <Tooltip content={PANELS[label].title} side="left" disabled={isActive}>
                <Button
                  variant="ghost"
                  size="icon"
                  isActive={isActive}
                  onClick={handleItemClick(label, fn)}
                  aria-label={label}
                  role="menuitem"
                  aria-expanded={isActive}
                  aria-controls={isActive ? PANEL_ID : undefined}
                  className="p-2 rounded-md"
                >
                  <Icon size={iconSize} className="text-current" aria-hidden="true" />
                </Button>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
