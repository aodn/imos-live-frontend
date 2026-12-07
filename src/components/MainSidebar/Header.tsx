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
        'flex items-center gap-x-4 px-8 py-2 md:py-4 -mx-4 shadow-lg  border-b border-line',
        className,
      )}
    >
      <div className="border-r border-primary flex-1 flex items-center md:justify-center justify-between">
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

      <div className="flex-1">
        <a href="/">
          <h1 className="text-title-lg text-primary text-left md:text-center">{title}</h1>
        </a>
      </div>
    </div>
  );
}
