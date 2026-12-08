import {
  ParticlesIcon,
  SizeIcon,
  LengthIcon,
  SpeedIcon,
  BoundariesIcon,
  IsobathsIcon,
} from '../Icons';
import { Dropdown } from '../Dropdown';
import { Switch } from '../Switch';
import { LabeledSlider } from '../Slider';
import {
  useMapUIStore,
  setWorldBoundariesEnabled,
  setIsobathsEnabled,
  setParticleConfig,
} from '@/store';
import { useId } from 'react';
import { useShallow } from 'zustand/shallow';
import { cn } from '@/utils';
import { ROW_ICON_CLASS, SECTION_TITLE_CLASS, ROW_LABEL_CLASS, ROW_HINT_CLASS } from './styles';
import type { ParticleConfig } from '@/AtlasRenderingSystem';
import { FADE_OPACITY_RANGE, POINT_SIZE_RANGE, SPEED_FACTOR_RANGE } from '@/AtlasRenderingSystem';

// Particle configuration options
const NUM_PARTICLES_OPTIONS = [10000, 30000, 60000, 100000].map(num => ({
  label: num,
  value: num,
}));

const POINT_SIZE_OPTIONS = {
  label: 'Size',
  ...POINT_SIZE_RANGE,
};

const FADE_OPACITY_OPTIONS = {
  label: 'Length',
  ...FADE_OPACITY_RANGE,
};

const SPEED_FACTOR_OPTIONS = {
  label: 'Speed',
  ...SPEED_FACTOR_RANGE,
};

// Show trail length as a percent of its allowed range.
function formatTrailLength(value: number) {
  const { min, max } = FADE_OPACITY_RANGE;
  return `${Math.round(((value - min) / (max - min)) * 100)}%`;
}

function RowLabel({
  id,
  icon,
  children,
}: {
  id?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span id={id} className={cn(ROW_LABEL_CLASS, 'flex items-center gap-2')}>
      {icon}
      {children}
    </span>
  );
}

export function OptionsSection() {
  const particleCountLabelId = useId();
  const { worldBoundariesEnabled, isobathsEnabled, particleConfig } = useMapUIStore(
    useShallow(s => ({
      worldBoundariesEnabled: s.worldBoundariesEnabled,
      isobathsEnabled: s.isobathsEnabled,
      particleConfig: s.particleConfig,
    })),
  );

  const handleParticleConfigChange =
    (key: keyof ParticleConfig) => (value: string | number | (string | number)[]) => {
      setParticleConfig({ [key]: value as number });
    };

  return (
    <div className="w-full px-4 py-3 flex flex-col gap-y-3">
      <section className="flex flex-col gap-y-4" aria-label="Particles">
        <h3 className={SECTION_TITLE_CLASS}>Particles</h3>

        <div className="flex items-center justify-between gap-3">
          <RowLabel
            id={particleCountLabelId}
            icon={<ParticlesIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          >
            Number
          </RowLabel>
          <Dropdown
            className="w-28"
            size="sm"
            variant="glass"
            ariaLabelledBy={particleCountLabelId}
            onChange={handleParticleConfigChange('nParticles')}
            options={NUM_PARTICLES_OPTIONS}
            initialValue={particleConfig.nParticles}
            position="auto"
            usePortal
          />
        </div>

        <LabeledSlider
          onChange={handleParticleConfigChange('pointSize')}
          label={POINT_SIZE_OPTIONS.label}
          formatValue={v => `${v.toFixed(1)} px`}
          icon={<SizeIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          value={particleConfig.pointSize}
          min={POINT_SIZE_OPTIONS.min}
          max={POINT_SIZE_OPTIONS.max}
          labelClassName={ROW_LABEL_CLASS}
        />

        <LabeledSlider
          onChange={handleParticleConfigChange('fadeOpacity')}
          label={FADE_OPACITY_OPTIONS.label}
          formatValue={formatTrailLength}
          icon={<LengthIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          value={particleConfig.fadeOpacity}
          min={FADE_OPACITY_OPTIONS.min}
          max={FADE_OPACITY_OPTIONS.max}
          step={0.005}
          labelClassName={ROW_LABEL_CLASS}
        />

        <LabeledSlider
          onChange={handleParticleConfigChange('speedFactor')}
          label={SPEED_FACTOR_OPTIONS.label}
          formatValue={v => `${v.toFixed(1)}×`}
          icon={<SpeedIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          value={particleConfig.speedFactor}
          min={SPEED_FACTOR_OPTIONS.min}
          max={SPEED_FACTOR_OPTIONS.max}
          labelClassName={ROW_LABEL_CLASS}
        />
      </section>

      <hr className="border-line" />

      <section className="flex flex-col gap-y-2" aria-label="Map overlays">
        <h3 className={SECTION_TITLE_CLASS}>Overlays</h3>

        <Switch
          size="sm"
          label="World boundaries"
          description="Country and territory borders"
          icon={<BoundariesIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          labelPosition="left"
          containerClassName="w-full justify-between"
          labelClassName={ROW_LABEL_CLASS}
          descriptionClassName={ROW_HINT_CLASS}
          initialValue={worldBoundariesEnabled}
          onChange={setWorldBoundariesEnabled}
        />

        <Switch
          size="sm"
          label="Isobaths"
          description="Lines of equal sea depth"
          icon={<IsobathsIcon size="base" className={ROW_ICON_CLASS} aria-hidden />}
          labelPosition="left"
          containerClassName="w-full justify-between"
          labelClassName={ROW_LABEL_CLASS}
          descriptionClassName={ROW_HINT_CLASS}
          initialValue={isobathsEnabled}
          onChange={setIsobathsEnabled}
          dataTestId="switch-isobathsEnabled"
        />
      </section>
    </div>
  );
}
