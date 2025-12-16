import { SortOption } from '@/store/searchStore';

interface SearchFiltersProps {
  sort: SortOption;
  rating: 'safe' | 'questionable' | 'all';
  onSortChange: (sort: SortOption) => void;
  onRatingChange: (rating: 'safe' | 'questionable' | 'all') => void;
  onFiltersChange?: (filters: { rating: string; category: string }) => void;
}

export function SearchFilters({
  sort: _sort,
  rating: _rating,
  onSortChange: _onSortChange,
  onRatingChange: _onRatingChange,
}: SearchFiltersProps) {
  // Filters are hidden for now - out of scope
  // Keeping props to avoid breaking parent components
  void _sort; void _rating; void _onSortChange; void _onRatingChange;
  
  return null;

  /* Sort and Rating filters - hidden for now, out of scope
  return (
    <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-surface-800 rounded-lg">
      {/* Sort *}
      <div className="flex items-center gap-2">
        <label className="text-sm text-surface-400">Sort:</label>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="input py-1.5 text-sm w-auto"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="popular">Most Favorites</option>
          <option value="views">Most Viewed</option>
          <option value="random">Random</option>
        </select>
      </div>

      {/* Rating *}
      <div className="flex items-center gap-2">
        <label className="text-sm text-surface-400">Rating:</label>
        <select
          value={rating}
          onChange={(e) => onRatingChange(e.target.value as 'safe' | 'questionable' | 'all')}
          className="input py-1.5 text-sm w-auto"
        >
          <option value="safe">Safe</option>
          <option value="questionable">Questionable</option>
          <option value="all">All</option>
        </select>
      </div>

      {/* Search syntax help *}
      <div className="flex-1 text-right">
        <button className="text-sm text-surface-500 hover:text-surface-300 underline-offset-2 hover:underline">
          Search syntax help
        </button>
      </div>
    </div>
  );
  */
}
