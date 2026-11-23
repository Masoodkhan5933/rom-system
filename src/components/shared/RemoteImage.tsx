'use client';

import { cn } from '@/lib/utils';

/**
 * User-pasted / uploaded dish images can come from any host.
 * next/image requires each hostname in next.config — use a plain img instead.
 */
export function RemoteImage({
  src,
  alt,
  className,
  fill,
}: {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          'bg-muted',
          fill && 'absolute inset-0',
          className,
        )}
        aria-label={alt}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn(fill && 'absolute inset-0 h-full w-full', className)}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
