// ===== Tag Types =====

export type TagCategory = 'general' | 'technology' | 'industry' | 'style' | 'meta';

export interface Tag {
  id: string;
  name: string;
  slug: string;
  category: TagCategory;
  description?: string;
  aliases: string[];
  usageCount: number;
  createdAt: string;
}

export interface TagInput {
  name: string;
  category: TagCategory;
  description?: string;
  aliases?: string[];
}

// Tag category colors (matching Danbooru style)
export const TAG_CATEGORY_COLORS: Record<TagCategory, string> = {
  general: '#0075F8',     // Blue
  technology: '#35C64A',  // Green
  industry: '#C835C8',    // Purple
  style: '#F8A800',       // Orange
  meta: '#FF0000',        // Red
};

export const TAG_CATEGORY_LABELS: Record<TagCategory, string> = {
  general: 'General',
  technology: 'Technology',
  industry: 'Industry',
  style: 'Style',
  meta: 'Meta',
};
