import { create } from 'zustand';
import { Site } from '@sitealike/shared';

export type SortOption = 'newest' | 'oldest' | 'popular' | 'views' | 'random' | 'relevance';

export interface SearchState {
  query: string;
  sites: Site[];
  isLoading: boolean;
  sort: SortOption;
  filters: {
    rating: '' | 'safe' | 'questionable' | 'explicit';
    category: string;
  };
  page: number;
  totalPages: number;
  total: number;
  
  // Actions
  setQuery: (query: string) => void;
  setSort: (sort: SortOption) => void;
  setFilters: (filters: { rating: '' | 'safe' | 'questionable' | 'explicit'; category: string }) => void;
  setPage: (page: number) => void;
  reset: () => void;
}

const initialState = {
  query: '',
  sites: [],
  isLoading: false,
  sort: 'newest' as SortOption,
  filters: {
    rating: '' as const,
    category: '',
  },
  page: 1,
  totalPages: 1,
  total: 0,
};

export const useSearchStore = create<SearchState>((set) => ({
  ...initialState,

  setQuery: (query) => set({ query }),
  setSort: (sort) => set({ sort, page: 1 }),
  setFilters: (filters) => set({ filters, page: 1 }),
  setPage: (page) => set({ page }),

  reset: () => set(initialState),
}));
