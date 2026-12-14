import type { Meta, StoryObj } from '@storybook/react';
import { ChartRangeBar } from './ChartRangeBar';

const meta: Meta<typeof ChartRangeBar> = {
  title: 'components/ChartRangeBar',
  component: ChartRangeBar,
  args: {
    rangeLabel: '26 Nov 2026 – 9 Dec 2026',
    buttons: ['1D', '3D', '1W', '2W', '1M', 'All'].map(text => ({ text })),
    activeIndex: 3,
    onSelect: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ChartRangeBar>;

export const Default: Story = {};

// No button matches after dragging the navigator.
export const NoneActive: Story = { args: { activeIndex: -1 } };
