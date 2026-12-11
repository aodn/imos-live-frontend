import type { Meta, StoryObj } from '@storybook/react';
import { ObservationPanel } from './LatestObservation';

const NOW = Date.now();

const meta: Meta<typeof ObservationPanel> = {
  title: 'components/ObservationPanel',
  component: ObservationPanel,
  args: {
    observationData: [
      { label: '0.7 m depth', value: '19.69', unit: '°C', timeStamp: NOW, color: '#3b6e8f' },
      {
        label: '0.9 m depth',
        value: '16.99',
        unit: '°C',
        timeStamp: NOW - 2 * 3_600_000,
        color: '#11b4da',
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof ObservationPanel>;

export const Default: Story = {};

// A single reading spans the full row.
export const SingleReading: Story = {
  args: {
    observationData: [
      { label: '10 m depth', value: '18.30', unit: '°C', timeStamp: NOW, color: '#3b6e8f' },
    ],
  },
};
