import type { Meta, StoryObj } from '@storybook/react';
import { PRODUCT } from '@/constants';
import { SiteHoverPopupContent } from './SiteHoverPopupContent';

const meta = {
  title: 'Components/PopupContent/SiteHoverPopupContent',
  component: SiteHoverPopupContent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof SiteHoverPopupContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { site: 'Brighton', date: '2026-07-25', product: PRODUCT.WAVE_BUOYS },
};

export const Mooring: Story = {
  args: { site: 'Maria Island', date: '2026-07-25', product: PRODUCT.MOORING_TIMESERIES_REALTIME },
};

// Long names wrap instead of being cut off
export const LongName: Story = {
  args: {
    site: 'Port Phillip Bay Water Quality Monitoring Station Hobsons Bay',
    date: '2026-07-25',
    product: PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
  },
};
