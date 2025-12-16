import { useState, useRef, useEffect } from 'react';
import { Tag, TAG_CATEGORY_COLORS } from '@sitealike/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { tagService } from '@/services/tagService';

interface SearchBarProps {
  onSearch: (query: string) => void;
  initialValue?: string;
  placeholder?: string;
}

export function SearchBar({
  onSearch,
  initialValue = '',
  placeholder = 'Search by tags... (e.g., react responsive -wordpress)',
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync with external initialValue changes
  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  // Extract the current word being typed for autocomplete
  const getCurrentWord = () => {
    const cursorPos = inputRef.current?.selectionStart || query.length;
    const beforeCursor = query.slice(0, cursorPos);
    const words = beforeCursor.split(/\s+/);
    const currentWord = words[words.length - 1] || '';
    // Remove prefix characters (-, ~) for search
    return currentWord.replace(/^[-~]/, '');
  };

  const debouncedWord = useDebounce(getCurrentWord(), 200);

  // Fetch suggestions
  useEffect(() => {
    if (debouncedWord.length < 1) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      try {
        const results = await tagService.searchTags(debouncedWord, 6);
        setSuggestions(results);
        setHighlightedIndex(0);
      } catch {
        setSuggestions([]);
      }
    };

    fetchSuggestions();
  }, [debouncedWord]);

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

  const insertTag = (tagName: string) => {
    const cursorPos = inputRef.current?.selectionStart || query.length;
    const beforeCursor = query.slice(0, cursorPos);
    const afterCursor = query.slice(cursorPos);
    
    // Find the start of the current word
    const words = beforeCursor.split(/\s+/);
    const currentWord = words[words.length - 1] || '';
    const prefix = currentWord.match(/^[-~]/)?.[0] || '';
    const wordStart = beforeCursor.length - currentWord.length;
    
    const newQuery = 
      query.slice(0, wordStart) + 
      prefix + 
      tagName + 
      ' ' + 
      afterCursor.trimStart();
    
    setQuery(newQuery);
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Tab' || (e.key === 'Enter' && suggestions[highlightedIndex])) {
        e.preventDefault();
        insertTag(suggestions[highlightedIndex]?.slug || suggestions[highlightedIndex]?.name || '');
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onSearch(query);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
    setShowSuggestions(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSubmit} className="relative">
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
          placeholder={placeholder}
          className="input pr-12"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-surface-400 hover:text-surface-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-surface-800 border border-surface-600 rounded-lg shadow-xl overflow-hidden">
          {suggestions.map((tag, index) => (
            <button
              key={tag.id}
              type="button"
              className={`w-full flex items-center justify-between px-4 py-2 text-left hover:bg-surface-700 ${
                index === highlightedIndex ? 'bg-surface-700' : ''
              }`}
              onClick={() => insertTag(tag.slug || tag.name)}
            >
              <span className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: TAG_CATEGORY_COLORS[tag.category] }}
                />
                <span className="text-surface-100">{tag.name}</span>
              </span>
              <span className="text-surface-500 text-sm">{tag.usageCount}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
