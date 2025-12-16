import { TagCategory, TAG_CATEGORY_COLORS } from '@shared/tag';

interface TagChipProps {
  name: string;
  category: TagCategory;
  count?: number;
  removable?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  size?: 'sm' | 'md';
}

export function TagChip({
  name,
  category,
  count,
  removable = false,
  onClick,
  onRemove,
  size = 'md',
}: TagChipProps) {
  const color = TAG_CATEGORY_COLORS[category];
  
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-0.5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-medium cursor-pointer transition-opacity hover:opacity-80 ${sizeClasses[size]}`}
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}30`,
      }}
      onClick={onClick}
    >
      <span>{name}</span>
      {count !== undefined && (
        <span className="opacity-70">({count})</span>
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
