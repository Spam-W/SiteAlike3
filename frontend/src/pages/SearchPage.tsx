import React, { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SiteGrid } from '../components/sites/SiteGrid';
import { SearchBar } from '../components/search/SearchBar';
import { SearchFilters } from '../components/search/SearchFilters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { Pagination } from '../components/common/Pagination';
import { useSearchStore, SortOption } from '../store/searchStore';
import { siteService } from '../services/siteService';
import type { SiteListItem } from '@sitealike/shared';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    query,
    filters,
    sort,
    page,
    setQuery,
    setFilters,
    setSort,
    setPage,
  } = useSearchStore();

  const [sites, setSites] = React.useState<SiteListItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const limit = 24;

  // Sync URL params to store on mount
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const rating = searchParams.get('rating') || '';
    const category = searchParams.get('category') || '';
    const sortParam = searchParams.get('sort') || 'relevance';
    const pageParam = parseInt(searchParams.get('page') || '1');

    setQuery(q);
    setFilters({
      rating: rating as 'safe' | 'questionable' | 'explicit' | '',
      category,
    });
    setSort(sortParam as SortOption);
    setPage(pageParam);
  }, []);

  // Update URL when store changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (filters.rating) params.set('rating', filters.rating);
    if (filters.category) params.set('category', filters.category);
    if (sort !== 'relevance') params.set('sort', sort);
    if (page > 1) params.set('page', page.toString());
    setSearchParams(params, { replace: true });
  }, [query, filters, sort, page, setSearchParams]);

  // Fetch sites
  const fetchSites = useCallback(async () => {
    setLoading(true);
    try {
      const response = await siteService.getSites({
        q: query,
        rating: filters.rating || undefined,
        category: filters.category || undefined,
        sort,
        page,
        limit,
      });
      setSites(response.data);
      setTotal(response.meta?.total || 0);
    } catch (error) {
      console.error('Error searching sites:', error);
      setSites([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [query, filters, sort, page]);

  useEffect(() => {
    fetchSites();
  }, [fetchSites]);

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <SearchBar
          onSearch={handleSearch}
          initialValue={query}
          placeholder="Search with tags... (e.g., react frontend -deprecated)"
        />
        <SearchFilters
          rating={filters.rating as 'safe' | 'questionable' | 'all' || 'all'}
          sort={sort}
          onRatingChange={(r) => { setFilters({ ...filters, rating: r === 'all' ? '' : r }); setPage(1); }}
          onSortChange={(s) => { setSort(s); setPage(1); }}
        />
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between text-gray-400 text-sm">
        <span>
          {loading ? 'Searching...' : `${total} result${total !== 1 ? 's' : ''} found`}
        </span>
        {query && (
          <button
            onClick={() => { setQuery(''); setFilters({ rating: '', category: '' }); }}
            className="text-blue-400 hover:text-blue-300"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner />
      ) : sites.length === 0 ? (
        <EmptyState
          title="No sites found"
          description={query ? 'Try adjusting your search terms or filters.' : 'No sites have been added yet.'}
        />
      ) : (
        <>
          <SiteGrid sites={sites} />
          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
};
