// ===== Search Types =====

export interface ParsedSearch {
  includeTags: string[];      // Tags that MUST be present (AND)
  excludeTags: string[];      // Tags that MUST NOT be present (- prefix)
  orGroups: string[][];       // OR groups using ~ prefix
  wildcards: string[];        // Wildcard patterns using *
  metaFilters: MetaFilter[];  // Special filters like rating:safe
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
