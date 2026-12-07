import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { ChevronRight, Download, Plus, Settings } from 'lucide-react';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A versatile button component with multiple variants, sizes, and states. Built with Radix UI Slot for composition and class-variance-authority for variant management.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: [
        'default',
        'destructive',
        'outline',
        'secondary',
        'ghost',
        'link',
        'floating',
        'glass',
      ],
      description: 'The visual style variant of the button',
    },
    size: {
      control: { type: 'select' },
      options: ['default', 'sm', 'lg', 'icon'],
      description: 'The size of the button',
    },
    isActive: {
      control: { type: 'boolean' },
      description: 'Whether the button is in an active state',
    },
    asChild: {
      control: { type: 'boolean' },
      description: 'Whether to render as a child component using Radix Slot',
    },
    disabled: {
      control: { type: 'boolean' },
      description: 'Whether the button is disabled',
    },
    children: {
      control: { type: 'text' },
      description: 'The content of the button',
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// Variants
export const Default: Story = {
  args: {
    children: 'Button',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: 'Delete',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: 'Button',
  },
};

// White with primary text at rest; fills with primary on hover, keyboard focus or when selected
export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Button',
  },
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    children: 'Button',
  },
};

export const Link: Story = {
  args: {
    variant: 'link',
    children: 'Link Button',
  },
};

// White icon button that sits on the map
export const Floating: Story = {
  args: {
    variant: 'floating',
    size: 'icon',
    className: 'p-2',
    children: <Plus />,
  },
  parameters: {
    backgrounds: { default: 'gray' },
  },
};

// Frosted map button; needs a colourful backdrop to show the blur
export const Glass: Story = {
  args: {
    variant: 'glass',
    size: 'icon',
    className: 'p-2',
    children: <Plus />,
  },
  decorators: [
    Story => (
      <div className="bg-linear-to-br from-sky-500 to-emerald-400 p-8">
        <Story />
      </div>
    ),
  ],
};

const VARIANTS = [
  'default',
  'destructive',
  'outline',
  'secondary',
  'ghost',
  'link',
  'floating',
  'glass',
] as const;

// Every variant at rest and with isActive, for reviewing the theme
export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_auto_auto] items-center gap-3 bg-surface-muted p-4">
      <span className="text-caption text-ink-subtle">Variant</span>
      <span className="text-caption text-ink-subtle">Rest</span>
      <span className="text-caption text-ink-subtle">Active</span>
      {VARIANTS.map(variant => (
        <div key={variant} className="contents">
          <span className="text-caption text-ink-muted">{variant}</span>
          <Button variant={variant}>
            <Settings />
            Button
          </Button>
          <Button variant={variant} isActive>
            <Settings />
            Button
          </Button>
        </div>
      ))}
    </div>
  ),
};

// Sizes
export const Small: Story = {
  args: {
    size: 'sm',
    children: 'Small Button',
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    children: 'Large Button',
  },
};

export const Icon: Story = {
  args: {
    size: 'icon',
    children: <Settings />,
  },
};

// States
export const Active: Story = {
  args: {
    isActive: true,
    children: 'Active Button',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: 'Disabled Button',
  },
};

// With icons
export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Download />
        Download
      </>
    ),
  },
};

export const WithIconRight: Story = {
  args: {
    children: (
      <>
        Continue
        <ChevronRight />
      </>
    ),
  },
};

export const IconOnly: Story = {
  args: {
    size: 'icon',
    variant: 'outline',
    children: <Plus />,
  },
};
