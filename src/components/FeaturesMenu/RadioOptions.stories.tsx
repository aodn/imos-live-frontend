import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RadioOptions } from './RadioOptions';

const meta = {
  title: 'components/FeaturesMenu/RadioOptions',
  component: RadioOptions,
  tags: ['autodocs'],
} satisfies Meta<typeof RadioOptions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    name: 'fruit',
    legend: 'Fruit',
    value: 'apple',
    onChange: () => {},
    options: [
      { value: 'apple', label: 'Apple' },
      { value: 'pear', label: 'Pear' },
      { value: 'plum', label: 'Plum' },
    ],
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <RadioOptions {...args} value={value} onChange={setValue} />;
  },
};
