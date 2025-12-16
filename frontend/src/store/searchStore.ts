import { create } from 'zustand';
import { Site } from '@shared/site';
import { SortOption } from '@shared/search';
import { siteService } from '@/services/siteService';

interface SearchState {
  query: string;
  sites: Site[];
  isLoading: boolean;
  sort: SortOption;
  rating: 'safe' | 'questionable' | 'all';
  page: number;
  totalPages: number;
  total: number;
  
  // Actions
  setQuery: (query: string) => void;
  setSort: (sort: SortOption) => void;
  setRating: (rating: 'safe' | 'questionable' | 'all') => void;
  setPage: (page: number) => void;
  search: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  query: '',
  sites: [],
  isLoading: false,
  sort: 'newest' as SortOption,
  rating: 'safe' as const,
  page: 1,
  totalPages: 1,
  total: 0,
};

export const useSearchStore = create<SearchState>((set, get) => ({
  ...initialState,

  setQuery: (query) => set({ query }),
  setSort: (sort) => set({ sort, page: 1 }),
  setRating: (rating) => set({ rating, page: 1 }),
  setPage: (page) => set({ page }),

  search: async () => {
    const { query, sort, rating, page } = get();
    set({ isLoading: true });

    try {
      const response = await siteService.searchSites({
        query,
        sort,
        rating,
        page,
        limit: 20,
      });

      set({
        sites: response.data,
        totalPages: response.meta?.totalPages || 1,
        total: response.meta?.total || 0,
        isLoading: false,
      });
    } catch (error) {
      console.error('Search failed:', error);
      set({ sites: [], isLoading: false });
    }
  },

  reset: () => set(initialState),
}));
