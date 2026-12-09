import { useState } from 'react';
import { cn } from '@/utils';
import { CheckIcon, CloseIcon } from '../Icons';

type SwitchProps = {
  initialValue?: boolean;
  // Controlled value; overrides internal state when set
  checked?: boolean;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  label?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
  description?: string;
  labelPosition?: 'left' | 'right' | 'top' | 'bottom';
  showIcons?: boolean;
  hoverEffect?: boolean;
  customColors?: {
    on?: string;
    off?: string;
    thumb?: string;
    thumbOn?: string;
  };
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full';
  className?: string;
  thumbClassName?: string;
  trackClassName?: string;
  labelClassName?: string;
  descriptionClassName?: string;
  dataTestId?: string;
};

export function Switch({
  initialValue = false,
  checked,
  onChange,
  disabled = false,
  size = 'md',
  variant = 'default',
  label,
  icon,
  containerClassName,
  description,
  labelPosition = 'right',
  showIcons = false,
  hoverEffect = true,
  customColors,
  rounded = 'full',
  className,
  thumbClassName,
  trackClassName,
  labelClassName,
  descriptionClassName,
  dataTestId,
}: SwitchProps) {
  const [internalOn, setIsOn] = useState(initialValue);
  const isOn = checked ?? internalOn;

  const handleToggle = () => {
    if (disabled) return;
    const newValue = !isOn;
    setIsOn(newValue);
    onChange?.(newValue);
  };

  // Size configurations
  const sizeConfig = {
    sm: {
      track: 'w-8 h-4',
      thumb: 'w-3 h-3',
      translate: 'translate-x-4',
      padding: 'p-0.5',
      icon: 'w-2 h-2',
    },
    md: {
      track: 'w-11 h-6',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5',
      padding: 'p-0.5',
      icon: 'w-3 h-3',
    },
    lg: {
      track: 'w-14 h-8',
      thumb: 'w-7 h-7',
      translate: 'translate-x-6',
      padding: 'p-0.5',
      icon: 'w-4 h-4',
    },
  };

  // Variant colors
  const variantColors = {
    default: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-primary',
  };

  // Rounded configurations
  const roundedConfig = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  };

  const config = sizeConfig[size];
  const activeColor = customColors?.on || variantColors[variant];
  const inactiveColor = customColors?.off || 'bg-line-strong';
  const thumbColor = isOn ? customColors?.thumbOn || 'bg-white' : customColors?.thumb || 'bg-white';

  const switchElement = (
    <button
      onClick={handleToggle}
      disabled={disabled}
      className={cn(
        'group relative inline-flex items-center transition-[color,background-color,filter,box-shadow] duration-200 ease-in-out',
        hoverEffect &&
          'enabled:hover:brightness-110 enabled:hover:ring-4 enabled:hover:ring-primary/20',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary ',
        config.track,
        config.padding,
        isOn ? activeColor : inactiveColor,
        roundedConfig[rounded],
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        trackClassName,
        className,
      )}
      role="switch"
      aria-checked={isOn}
      aria-disabled={disabled}
      data-testid={dataTestId}
    >
      <span
        className={cn(
          'inline-block transform transition-[transform,translate,scale,box-shadow] duration-200 ease-in-out shadow-md',
          hoverEffect && 'group-enabled:group-hover:shadow-lg group-enabled:group-hover:scale-105',
          'flex items-center justify-center',
          config.thumb,
          isOn ? config.translate : 'translate-x-0',
          thumbColor,
          roundedConfig[rounded],
          thumbClassName,
        )}
      >
        {showIcons && (
          <span className="flex items-center justify-center">
            {isOn ? (
              <CheckIcon className={cn(config.icon, 'text-success')} />
            ) : (
              <CloseIcon className={cn(config.icon, 'text-danger')} />
            )}
          </span>
        )}
      </span>
    </button>
  );

  const labelElement = label && (
    <div className="flex items-center gap-2">
      {icon}
      <div className="flex flex-col">
        <span className={cn('text-sm font-medium text-ink-muted', labelClassName)}>{label}</span>
        {description && (
          <span className={cn('text-xs text-ink-muted', descriptionClassName)}>{description}</span>
        )}
      </div>
    </div>
  );

  if (!label) {
    return switchElement;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-4 self-start',
        {
          'flex-row-reverse': labelPosition === 'left',
          'flex-col-reverse items-start': labelPosition === 'top',
          'flex-col': labelPosition === 'bottom',
        },
        containerClassName,
      )}
    >
      {switchElement}
      {labelElement}
    </div>
  );
}
