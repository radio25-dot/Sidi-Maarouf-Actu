import { useState } from 'react';
import type { TimelineIconName } from '../types/news';
import { CategoryIcon } from './CategoryIcon';

interface EditorialImageProps {
  src: string;
  alt: string;
  title?: string;
  iconName?: TimelineIconName;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  title,
  iconName = 'building',
  className = 'w-full h-full object-cover',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#F2EDE4] via-[#EAE3D7] to-[#DFD6C7] flex flex-col items-center justify-center p-6 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-full border border-[#C9BFA9] bg-[#FBF9F5] flex items-center justify-center text-[#57534E] mb-3">
          <CategoryIcon name={iconName} className="w-5 h-5" />
        </div>
        {title && (
          <p className="font-serif text-sm text-[#44403C] line-clamp-2 max-w-xs">
            {title}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
