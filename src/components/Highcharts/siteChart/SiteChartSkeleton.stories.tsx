import type { Meta, StoryObj } from '@storybook/react';
import { SiteChartSkeleton } from './SiteChartSkeleton';

const meta: Meta<typeof SiteChartSkeleton> = {
  title: 'components/SiteChartSkeleton',
  component: SiteChartSkeleton,
  args: { label: 'Loading wave data…' },
};

export default meta;
type Story = StoryObj<typeof SiteChartSkeleton>;

export const Default: Story = {};

// Mooring charts show more variables.
export const ManyCards: Story = { args: { label: 'Loading mooring data…', cards: 4 } };
