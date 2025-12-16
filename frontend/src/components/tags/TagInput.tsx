import { useState, useRef, useEffect, useCallback } from 'react';
import { Tag, TAG_CATEGORY_COLORS } from '@sitealike/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { tagService } from '@/services/tagService';

interface TagInputProps {
  selectedTags: Tag[];
  onTagAdd?: (tag: Tag) => void;
  onTagRemove?: (tag: Tag) => void;
  onTagsChange?: (tags: Tag[]) => void;
  placeholder?: string;
  maxTags?: number;
}

export function TagInput({
  selectedTags,
  onTagAdd,
  onTagRemove,
  onTagsChange,
  placeholder = 'Add tags...',
  maxTags = 20,
}: TagInputProps) {
  const handleTagAdd = useCallback((tag: Tag) => {
    if (onTagsChange) {
      onTagsChange([...selectedTags, tag]);
    } else if (onTagAdd) {
      onTagAdd(tag);
    }
  }, [selectedTags, onTagsChange, onTagAdd]);

  const handleTagRemove = useCallback((tag: Tag) => {
    if (onTagsChange) {
      onTagsChange(selectedTags.filter(t => t.id !== tag.id));
    } else if (onTagRemove) {
      onTagRemove(tag);
    }
  }, [selectedTags, onTagsChange, onTagRemove]);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const debouncedQuery = useDebounce(query, 300);

  // Fetch suggestions when query changes
  useEffect(() => {
    if (debouncedQuery.length < 1) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoading(true);
      try {
        const results = await tagService.searchTags(debouncedQuery, 10);
        // Filter out already selected tags
        const filtered = results.filter(
          (tag) => !selectedTags.some((selected) => selected.id === tag.id)
        );
        setSuggestions(filtered);
        setHighlightedIndex(0);
      } catch (error) {
        console.error('Failed to fetch tag suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, selectedTags]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = useCallback((tag: Tag) => {
    if (selectedTags.length >= maxTags) return;
    handleTagAdd(tag);
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  }, [selectedTags.length, maxTags, handleTagAdd]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && suggestions[highlightedIndex]) {
      e.preventDefault();
      handleSelect(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    } else if (e.key === 'Backspace' && query === '' && selectedTags.length > 0) {
      handleTagRemove(selectedTags[selectedTags.length - 1]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Input with selected tags */}
      <div className="flex flex-wrap gap-2 p-2 bg-surface-800 border border-surface-600 rounded-lg focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent">
        {/* Selected tags */}
        {selectedTags.map((tag) => (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-sm font-medium"
            style={{
              backgroundColor: `${TAG_CATEGORY_COLORS[tag.category]}20`,
              color: TAG_CATEGORY_COLORS[tag.category],
              border: `1px solid ${TAG_CATEGORY_COLORS[tag.category]}30`,
            }}
          >
            {tag.name}
            <button
              type="button"
              onClick={() => handleTagRemove(tag)}
              className="hover:opacity-60"
            >
              ×
            </button>
          </span>
        ))}
        
        {/* Input */}
        {selectedTags.length < maxTags && (
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder={selectedTags.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-surface-100 placeholder-surface-400"
          />
        )}
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && (suggestions.length > 0 || isLoading) && (
        <div className="absolute z-50 w-full mt-1 bg-surface-800 border border-surface-600 rounded-lg shadow-xl max-h-64 overflow-y-auto">
          {isLoading ? (
            <div className="px-4 py-3 text-surface-400 text-sm">Loading...</div>
          ) : (
            suggestions.map((tag, index) => (
              <button
                key={tag.id}
                type="button"
                className={`w-full flex items-center justify-between px-4 py-2 text-left hover:bg-surface-700 ${
                  index === highlightedIndex ? 'bg-surface-700' : ''
                }`}
                onClick={() => handleSelect(tag)}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: TAG_CATEGORY_COLORS[tag.category] }}
                  />
                  <span className="text-surface-100">{tag.name}</span>
                  {(tag.aliases?.length ?? 0) > 0 && (
                    <span className="text-surface-500 text-xs">
                      ({tag.aliases?.slice(0, 2).join(', ')})
                    </span>
                  )}
                </span>
                <span className="text-surface-500 text-sm">{tag.usageCount}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
