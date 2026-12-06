import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'components/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
  },
  args: {
    content: 'No data for the selected date',
    children: <Button variant="outline">Hover me</Button>,
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TopEnd: Story = {
  args: { side: 'top', align: 'end' },
};

export const Left: Story = {
  args: { side: 'left' },
};
