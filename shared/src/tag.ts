// ===== Tag Types =====

export type TagCategory = 
  | 'general' 
  | 'technology' 
  | 'design'
  | 'content'
  | 'functionality'
  | 'industry' 
  | 'style' 
  | 'platform'
  | 'audience'
  | 'meta';

export interface Tag {
  id: string;
  name: string;
  slug?: string;
  category: TagCategory;
  description?: string;
  aliases?: string[];
  usageCount: number;
  createdAt?: string;
}

export interface TagInput {
  name: string;
  category: TagCategory;
  description?: string;
  aliases?: string[];
}

// Tag category colors (matching Danbooru style)
export const TAG_CATEGORY_COLORS: Record<TagCategory, string> = {
  general: '#0075F8',       // Blue
  technology: '#35C64A',    // Green
  design: '#FF69B4',        // Hot Pink
  content: '#9370DB',       // Medium Purple
  functionality: '#20B2AA', // Light Sea Green
  industry: '#C835C8',      // Purple
  style: '#F8A800',         // Orange
  platform: '#4169E1',      // Royal Blue
  audience: '#3CB371',      // Medium Sea Green
  meta: '#FF0000',          // Red
};

export const TAG_CATEGORY_LABELS: Record<TagCategory, string> = {
  general: 'General',
  technology: 'Technology',
  design: 'Design',
  content: 'Content',
  functionality: 'Functionality',
  industry: 'Industry',
  style: 'Style',
  platform: 'Platform',
  audience: 'Audience',
  meta: 'Meta',
};
