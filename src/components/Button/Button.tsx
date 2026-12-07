import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const buttonVariants = cva(
  "cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-btn transition-none disabled:pointer-events-none disabled:opacity-70 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:w-4 [&_svg:not([class*='size-'])]:h-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-primary focus-visible:ring-primary/50 focus-visible:ring-4 [&[aria-invalid='true']]:ring-red-500/20 [&[aria-invalid='true']]:border-red-500",
  {
    variants: {
      variant: {
        // Main call to action: solid primary
        default:
          'border border-primary bg-primary text-white shadow-sm hover:border-[color-mix(in_srgb,var(--color-primary),black_15%)] hover:bg-[color-mix(in_srgb,var(--color-primary),black_15%)]',
        destructive:
          'bg-danger text-white shadow-sm hover:bg-[color-mix(in_srgb,var(--color-danger),black_15%)] focus-visible:ring-danger/20',
        // Neutral bordered button on a white surface
        outline:
          'border border-line bg-white text-ink-muted shadow-sm hover:bg-primary-soft hover:text-primary',
        // White with primary text; primary on hover, keyboard focus or when selected.
        // The ring is inset so overflow-hidden parents don't clip it.
        secondary:
          'bg-white text-primary shadow-sm inset-ring inset-ring-primary/30 hover:bg-primary hover:text-white focus-visible:bg-primary focus-visible:text-white',
        // No background of its own; takes the colour of the surface it sits on
        ghost: 'text-ink-muted hover:bg-primary-soft hover:text-primary',
        link: 'text-primary underline-offset-4 hover:underline',
        // White button with a shadow, placed directly on the map
        floating: 'bg-white text-ink-muted shadow-md hover:bg-primary-soft hover:text-primary',
        // Frosted-glass version of `floating`, for buttons over the map
        glass: 'frosted-panel text-ink shadow-md hover:bg-white/90 hover:text-primary',
      },
      size: {
        default: 'h-9 px-3 py-[2px] [&:has(>svg)]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 [&:has(>svg)]:px-2.5',
        lg: 'h-10 rounded-md px-6 [&:has(>svg)]:px-4',
        icon: 'w-fit h-fit',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;

// isActive = selected/toggled on; selected buttons darken on hover so hover stays visible
const SELECTED =
  'bg-primary text-white hover:bg-[color-mix(in_srgb,var(--color-primary),black_15%)] hover:text-white';
const activeBgByVariant: Record<ButtonVariant, string> = {
  // Already primary, so selected darkens it
  default:
    'border-[color-mix(in_srgb,var(--color-primary),black_15%)] bg-[color-mix(in_srgb,var(--color-primary),black_15%)] hover:bg-[color-mix(in_srgb,var(--color-primary),black_15%)]',
  // Darken danger without a dedicated token
  destructive:
    'bg-[color-mix(in_srgb,var(--color-danger),black_15%)] hover:bg-[color-mix(in_srgb,var(--color-danger),black_30%)]',
  outline: `border-primary ${SELECTED}`,
  secondary: SELECTED,
  ghost: SELECTED,
  link: '',
  floating: SELECTED,
  // bg-none drops the .frosted-panel gradient, which would paint over the background color
  glass: `bg-none ${SELECTED}`,
};

export function Button({
  className,
  variant,
  size,
  asChild = false,
  isActive = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isActive?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';
  const activeClass = isActive ? activeBgByVariant[variant || 'default'] : '';
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), activeClass, className)}
      {...props}
    />
  );
}
