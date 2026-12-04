import { Dropdown } from '../Dropdown';
import { Switch } from '../Switch';
import { LabeledSlider } from '../Slider';
import {
  useMapUIStore,
  setWorldBoundariesEnabled,
  setIsobathsEnabled,
  setParticleConfig,
} from '@/store';
import { useShallow } from 'zustand/shallow';
import { cn } from '@/utils';
import { ITEM_LABEL_CLASS, ITEM_HINT_CLASS } from './styles';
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

export function OptionsSection() {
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
    <div className="w-full px-4 py-3 flex flex-col items-start divide-y divide-line">
      {/* Particle Controls */}
      <div className="w-full pb-3">
        <div className="flex flex-col gap-y-2">
          <Dropdown
            label="Number of particles"
            labelClassName={ITEM_LABEL_CLASS}
            className="w-full"
            onChange={handleParticleConfigChange('nParticles')}
            options={NUM_PARTICLES_OPTIONS}
            initialValue={particleConfig.nParticles}
            position="auto"
            usePortal
          />

          <LabeledSlider
            onChange={handleParticleConfigChange('pointSize')}
            label={POINT_SIZE_OPTIONS.label}
            value={particleConfig.pointSize}
            min={POINT_SIZE_OPTIONS.min}
            max={POINT_SIZE_OPTIONS.max}
            labelClassName={cn(ITEM_LABEL_CLASS, 'w-12')}
            valueClassName={ITEM_HINT_CLASS}
          />

          <LabeledSlider
            onChange={handleParticleConfigChange('fadeOpacity')}
            label={FADE_OPACITY_OPTIONS.label}
            value={particleConfig.fadeOpacity}
            min={FADE_OPACITY_OPTIONS.min}
            max={FADE_OPACITY_OPTIONS.max}
            step={0.005}
            decimals={3}
            labelClassName={cn(ITEM_LABEL_CLASS, 'w-12')}
            valueClassName={ITEM_HINT_CLASS}
          />

          <LabeledSlider
            onChange={handleParticleConfigChange('speedFactor')}
            label={SPEED_FACTOR_OPTIONS.label}
            value={particleConfig.speedFactor}
            min={SPEED_FACTOR_OPTIONS.min}
            max={SPEED_FACTOR_OPTIONS.max}
            labelClassName={cn(ITEM_LABEL_CLASS, 'w-12')}
            valueClassName={ITEM_HINT_CLASS}
          />
        </div>
      </div>

      {/* Map Controls */}
      <div className="w-full pt-3">
        <div className="flex flex-col justify-self-start gap-y-2">
          <Switch
            label="World boundaries"
            labelPosition="left"
            labelClassName={ITEM_LABEL_CLASS}
            initialValue={worldBoundariesEnabled}
            onChange={setWorldBoundariesEnabled}
          />

          <Switch
            label="Isobaths"
            labelPosition="left"
            labelClassName={ITEM_LABEL_CLASS}
            initialValue={isobathsEnabled}
            onChange={setIsobathsEnabled}
            dataTestId="switch-isobathsEnabled"
          />
        </div>
      </div>
    </div>
  );
}
