import { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Cpu,
  CupSoda,
  Glasses,
  KeyRound,
  Package,
} from 'lucide-react';
import type { FoundItem, ItemCategory } from '../types/lostAndFound.ts';

interface ItemThumbnailProps {
  item: FoundItem;
  className?: string;
}

function getCategoryIcon(category: ItemCategory) {
  switch (category) {
    case 'Bags & Packs':
      return Backpack;
    case 'Electronics':
      return Cpu;
    case 'Keys & IDs':
      return KeyRound;
    case 'Drinkware':
      return CupSoda;
    case 'Eyewear & Apparel':
      return Glasses;
    case 'Books & Study':
      return BookOpen;
    default:
      return Package;
  }
}

export function ItemThumbnail({ item, className = '' }: ItemThumbnailProps) {
  const [imageError, setImageError] = useState(false);
  const Icon = getCategoryIcon(item.category);

  if (item.imageUrl && !imageError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-slate-100 p-4 text-slate-700 ${className}`}
      aria-label={`${item.category} catalog card for ${item.title}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.35) 1px, transparent 0)',
          backgroundSize: '16px 16px',
        }}
      />
      <div className="relative flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono tabular-nums">{item.id}</span>
        <span>{item.category}</span>
      </div>
      <div className="relative my-auto flex flex-col items-center justify-center py-3 text-center">
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs">
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <span className="line-clamp-1 max-w-[90%] text-xs font-medium text-slate-600">
          {item.color}
        </span>
      </div>
      <div className="relative truncate text-[11px] text-slate-500">
        {item.locationFound}
      </div>
    </div>
  );
}
