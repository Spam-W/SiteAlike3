import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TagChip } from '../components/tags/TagChip';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Pagination } from '../components/common/Pagination';
import { tagService } from '../services/tagService';
import type { Tag, TagCategory } from '@sitealike/shared';

const CATEGORIES: { value: TagCategory | ''; label: string }[] = [
  { value: '', label: 'All Categories' },
  { value: 'general', label: 'General' },
  { value: 'technology', label: 'Technology' },
  { value: 'design', label: 'Design' },
  { value: 'content', label: 'Content' },
  { value: 'functionality', label: 'Functionality' },
  { value: 'industry', label: 'Industry' },
  { value: 'style', label: 'Style' },
  { value: 'platform', label: 'Platform' },
  { value: 'audience', label: 'Audience' },
  { value: 'meta', label: 'Meta' },
];

export const TagsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tags, setTags] = useState<Tag[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const category = (searchParams.get('category') || '') as TagCategory | '';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 50;

  useEffect(() => {
    const fetchTags = async () => {
      setLoading(true);
      try {
        const response = await tagService.getTags({
          category: category || undefined,
          search: search || undefined,
          page,
          limit,
          sort: 'popular',
        });
        setTags(response.data);
        setTotal(response.meta?.total || 0);
      } catch (error) {
        console.error('Error fetching tags:', error);
        setTags([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTags();
  }, [category, search, page]);

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    if (updates.category !== undefined || updates.search !== undefined) {
      params.delete('page');
    }
    setSearchParams(params);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-100">Browse Tags</h1>
        <span className="text-gray-400">{total} tags total</span>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-48">
            <input
              type="text"
              value={search}
              onChange={(e) => updateParams({ search: e.target.value })}
              placeholder="Search tags..."
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => updateParams({ category: e.target.value })}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tags Grid */}
      {loading ? (
        <LoadingSpinner />
      ) : tags.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          No tags found matching your criteria.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                to={`/search?q=${encodeURIComponent(tag.name)}`}
                className="flex items-center justify-between bg-gray-800 hover:bg-gray-750 rounded-lg p-3 border border-gray-700 transition-colors group"
              >
                <TagChip tag={tag} clickable={false} />
                <span className="text-gray-500 text-sm group-hover:text-gray-400">
                  {tag.usageCount} site{tag.usageCount !== 1 ? 's' : ''}
                </span>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(p) => updateParams({ page: p.toString() })}
            />
          )}
        </>
      )}

      {/* Category Legend */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Tag Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {CATEGORIES.filter(c => c.value).map((cat) => (
            <button
              key={cat.value}
              onClick={() => updateParams({ category: cat.value })}
              className="text-left text-sm text-gray-300 hover:text-white"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
