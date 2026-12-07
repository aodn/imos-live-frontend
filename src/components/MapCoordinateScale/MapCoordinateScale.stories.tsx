import type { Meta, StoryObj } from '@storybook/react';
import { MapCoordinateScale } from './MapCoordinateScale';

const meta = {
  title: 'components/MapCoordinateScale',
  component: MapCoordinateScale,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof MapCoordinateScale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { lat: -35.68, lng: 151.27, scaleLabel: '500m', barWidthPx: 80 },
};

export const NoCursor: Story = {
  args: { lat: null, lng: null, scaleLabel: '50km', barWidthPx: 60 },
};
