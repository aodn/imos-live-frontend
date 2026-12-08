import type { Meta, StoryObj } from '@storybook/react';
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
  args: { site: 'Brighton', date: '2026-07-25T02:00:00Z', label: 'Wave Buoy' },
};

export const Mooring: Story = {
  args: { site: 'Maria Island', date: '2026-07-25T02:00:00Z', label: 'NRS Mooring' },
};
