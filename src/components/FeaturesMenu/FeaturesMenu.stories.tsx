import type { Meta, StoryObj } from '@storybook/react';
import { ClockIcon, GlobeFilledIcon, OptionsIcon, RulerIcon } from '../Icons';
import { FeaturesMenu } from './FeaturesMenu';

const meta = {
  title: 'components/FeaturesMenu',
  component: FeaturesMenu,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    Story => (
      <div className="relative h-96 bg-ink-muted">
        <Story />
      </div>
    ),
  ],
  tags: ['autodocs'],
} satisfies Meta<typeof FeaturesMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    className: 'absolute top-2 right-2',
    features: [
      { icon: OptionsIcon, label: 'Options' },
      { icon: GlobeFilledIcon, label: 'Maps' },
      { icon: RulerIcon, label: 'Measure distance' },
      { icon: ClockIcon, label: 'Timezone' },
    ],
  },
};

export const Compact: Story = {
  args: {
    ...Primary.args,
    iconSize: 'lg',
  },
};
