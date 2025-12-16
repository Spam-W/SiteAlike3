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
export declare const TAG_CATEGORY_COLORS: Record<TagCategory, string>;
export declare const TAG_CATEGORY_LABELS: Record<TagCategory, string>;
//# sourceMappingURL=tag.d.ts.map