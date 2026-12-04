import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { PRODUCT, SITE_GROUP } from '@/constants';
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

// Only circle-marker products on, so the no-data entry shows a single grey circle.
export const CirclesOnly: Story = {
  decorators: [
    Story => {
      setProductEnabledByProduct(
        PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
        false,
      );
      return <Story />;
    },
  ],
};
