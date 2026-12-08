import type { Meta, StoryObj } from '@storybook/react';
import { SelectedPointPopup } from './SelectedPointPopup';
import { ArrowRightIcon, ThermometerIcon } from '@/components/Icons';

const meta = {
  title: 'Components/PopupContent/SelectedPointPopup',
  component: SelectedPointPopup,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof SelectedPointPopup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    lat: -35.44,
    lng: 134.64,
    rows: [
      {
        key: 'current',
        label: 'ocean current speed',
        detail: '318° (SE)',
        value: '0.17',
        unit: 'm/s',
        tone: 'primary',
        icon: <ArrowRightIcon color="ink" className="text-current" style={{ rotate: '-318deg' }} />,
      },
      {
        key: 'ssta',
        label: 'sea surface temperature anomaly',
        value: '+0.35',
        unit: '°C',
        tone: 'danger',
        icon: <ThermometerIcon color="ink" className="text-current" />,
      },
    ],
    onClose: () => {},
  },
};

// Plain SST stays primary; the category note names the heatwave level
export const SstAndCategory: Story = {
  args: {
    lat: -35.44,
    lng: 134.64,
    rows: [
      {
        key: 'sst',
        label: 'sea surface temperature',
        value: '18.42',
        unit: 'degC',
        tone: 'primary',
        icon: <ThermometerIcon color="ink" className="text-current" />,
      },
      {
        key: 'mhw',
        label: 'MHW Category mosaic',
        note: 'Moderate',
        value: '1',
        tone: 'danger',
        icon: <ThermometerIcon color="ink" className="text-current" />,
      },
    ],
  },
};

export const Loading: Story = {
  args: { lat: -35.44, lng: 134.64, rows: [], isLoading: true },
};

export const NoData: Story = {
  args: { lat: -35.44, lng: 134.64, rows: [] },
};
