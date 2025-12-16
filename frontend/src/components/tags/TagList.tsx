import { Tag, TagCategory, TAG_CATEGORY_LABELS } from '@sitealike/shared';
import { TagChip } from './TagChip';

interface TagListProps {
  tags: Tag[];
  onTagClick?: (tag: Tag) => void;
  grouped?: boolean;
  size?: 'sm' | 'md';
}

export function TagList({ tags, onTagClick, grouped = false, size = 'md' }: TagListProps) {
  if (!grouped) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <TagChip
            key={tag.id}
            name={tag.name}
            category={tag.category}
            count={tag.usageCount}
            onClick={() => onTagClick?.(tag)}
            size={size}
          />
        ))}
      </div>
    );
  }

  // Group tags by category
  const groupedTags = tags.reduce<Record<TagCategory, Tag[]>>((acc, tag) => {
    if (!acc[tag.category]) {
      acc[tag.category] = [];
    }
    acc[tag.category].push(tag);
    return acc;
  }, {} as Record<TagCategory, Tag[]>);

  const categoryOrder: TagCategory[] = ['general', 'technology', 'industry', 'style', 'meta'];

  return (
    <div className="space-y-4">
      {categoryOrder.map((category) => {
        const categoryTags = groupedTags[category];
        if (!categoryTags?.length) return null;

        return (
          <div key={category}>
            <h4 className="text-sm font-medium text-surface-400 mb-2">
              {TAG_CATEGORY_LABELS[category]}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {categoryTags.map((tag) => (
                <TagChip
                  key={tag.id}
                  name={tag.name}
                  category={tag.category}
                  count={tag.usageCount}
                  onClick={() => onTagClick?.(tag)}
                  size={size}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
