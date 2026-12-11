import type { Meta, StoryObj } from '@storybook/react';
import { SiteChartHeader } from './SiteChartHeader';

const meta: Meta<typeof SiteChartHeader> = {
  title: 'components/SiteChartHeader',
  component: SiteChartHeader,
  args: { site: 'SA-COFFIN-BAY', lat: -34.49, lng: 135.38, lastReading: Date.now() - 20 * 60_000 },
};

export default meta;
type Story = StoryObj<typeof SiteChartHeader>;

export const Default: Story = {};

// Reading older than the live window.
export const Stale: Story = { args: { lastReading: Date.now() - 3 * 24 * 3_600_000 } };
