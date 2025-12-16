export interface ParsedSearch {
    includeTags: string[];
    excludeTags: string[];
    orGroups: string[][];
    wildcards: string[];
    metaFilters: MetaFilter[];
}
export interface MetaFilter {
    key: string;
    value: string;
}
export type SortOption = 'newest' | 'oldest' | 'popular' | 'random' | 'views';
export interface SearchParams {
    query?: string;
    page?: number;
    limit?: number;
    sort?: SortOption;
    rating?: 'safe' | 'questionable' | 'all';
}
export interface SavedSearch {
    id: string;
    userId: string;
    name: string;
    query: string;
    notifyOnNew: boolean;
    createdAt: string;
    lastUsedAt?: string;
}
export interface SavedSearchInput {
    name: string;
    query: string;
    notifyOnNew?: boolean;
}
//# sourceMappingURL=search.d.ts.map