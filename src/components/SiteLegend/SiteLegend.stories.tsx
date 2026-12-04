import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { SITE_GROUP } from '@/constants';
import { setProductEnabledByProduct } from '@/store';
import { SiteLegend } from './SiteLegend';

// The legend only lists enabled site products, so turn them all on.
const withAllSitesEnabled: Decorator = Story => {
  SITE_GROUP.forEach(product => setProductEnabledByProduct(product, true));
  return <Story />;
};

const meta = {
  title: 'components/SiteLegend',
  component: SiteLegend,
  parameters: {
    layout: 'centered',
  },
  decorators: [withAllSitesEnabled],
  tags: ['autodocs'],
} satisfies Meta<typeof SiteLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Collapsed: Story = {
  args: { defaultCollapsed: true },
};
