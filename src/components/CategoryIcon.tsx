import {
  Building2,
  Cpu,
  Landmark,
  Leaf,
  Megaphone,
  Palette,
  TrainFront,
} from 'lucide-react';
import type { TimelineIconName } from '../types/news';

interface CategoryIconProps {
  name: TimelineIconName;
  className?: string;
}

export function CategoryIcon({ name, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (name) {
    case 'building':
      return <Building2 className={className} aria-hidden="true" />;
    case 'train':
      return <TrainFront className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'leaf':
      return <Leaf className={className} aria-hidden="true" />;
    case 'megaphone':
    default:
      return <Megaphone className={className} aria-hidden="true" />;
  }
}
