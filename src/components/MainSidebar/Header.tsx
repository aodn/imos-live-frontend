import { getScaledDimensions, cn } from '@/utils';
import type { HeaderData } from './MainSidebarContent';
import { Image } from '../Image';
import { Button } from '../Button';
import { MenuIcon } from '../Icons';

export type HeaderProps = {
  className?: string;
  onMenuClick?: () => void;
} & HeaderData;

export function Header({ image, title, className, onMenuClick }: HeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center md:justify-center gap-x-6 px-8 py-2 md:py-4 -mx-4 border-b border-line',
        className,
      )}
    >
      <div className="border-r border-primary flex-1 md:flex-none md:pr-6 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onMenuClick}
          aria-label="open sidebar"
        >
          <MenuIcon size="xl" className="text-current" />
        </Button>
        <Image
          src={image.src}
          alt={image.alt || 'imos logo'}
          height={50}
          imageClassName="cursor-pointer"
          onClick={() => (window.location.href = 'https://imos.org.au')}
          width={
            getScaledDimensions({
              by: 'height',
              value: 50,
              intrinsicHeight: image.height || 63,
              intrinsicWidth: image.width || 147,
            }).width
          }
        />
      </div>

      <div className="flex-1 md:flex-none">
        <a href="/">
          <h1
            className={cn(
              'text-[22px] font-light leading-normal not-italic',
              'text-(--Brand---primary-1,#3B6E8F) text-left',
            )}
          >
            {title}
          </h1>
        </a>
      </div>
    </div>
  );
}
