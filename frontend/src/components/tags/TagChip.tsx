import { Tag, TagCategory, TAG_CATEGORY_COLORS } from '@sitealike/shared';

interface TagChipProps {
  tag?: Tag;
  name?: string;
  category?: TagCategory;
  count?: number;
  removable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  size?: 'sm' | 'md';
}

export function TagChip({
  tag,
  name,
  category,
  count,
  removable = false,
  clickable = true,
  onClick,
  onRemove,
  size = 'md',
}: TagChipProps) {
  const displayName = name ?? tag?.name ?? '';
  const displayCategory = category ?? tag?.category ?? 'general';
  const displayCount = count ?? tag?.usageCount;
  const color = TAG_CATEGORY_COLORS[displayCategory];
  
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-0.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-medium ${clickable ? 'cursor-pointer' : ''} transition-opacity hover:opacity-80 ${sizeClasses[size]}`}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}30`,
      }}
      onClick={clickable ? onClick : undefined}
    >
      <span>{displayName}</span>
      {displayCount !== undefined && (
        <span className="opacity-70">({displayCount})</span>
      )}
      {removable && (
        <button
          type="button"
          className="ml-0.5 hover:opacity-60"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
