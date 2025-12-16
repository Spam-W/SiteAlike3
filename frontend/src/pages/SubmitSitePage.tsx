import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TagInput } from '../components/tags/TagInput';
import { siteService } from '../services/siteService';
import { useAuthStore } from '../store/authStore';
import type { Tag } from '@sitealike/shared';

export const SubmitSitePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<Tag[]>([]);
  const [rating, setRating] = useState<'safe' | 'questionable' | 'explicit'>('safe');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate URL
      let normalizedUrl = url.trim();
      if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
        normalizedUrl = 'https://' + normalizedUrl;
      }

      new URL(normalizedUrl); // Throws if invalid

      await siteService.createSite({
        url: normalizedUrl,
        name: name.trim(),
        description: description.trim(),
        tagIds: tags.map(t => t.id),
        rating,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Please enter a valid URL');
      } else {
        setError('Failed to submit site. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center">
        <h1 className="text-2xl font-bold text-gray-100 mb-4">Submit a Website</h1>
        <p className="text-gray-400 mb-6">You need to be signed in to submit websites.</p>
        <a
          href="/login"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg inline-block"
        >
          Sign In
        </a>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto mt-16 text-center">
        <div className="bg-green-900/50 border border-green-700 rounded-lg p-8">
          <svg className="w-16 h-16 text-green-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-100 mb-2">Site Submitted!</h2>
          <p className="text-gray-300">
            Your submission will be reviewed by a moderator. Redirecting...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-100 mb-2">Submit a Website</h1>
      <p className="text-gray-400 mb-8">
        Share an interesting website with the community. Your submission will be reviewed before being published.
      </p>

      {error && (
        <div className="mb-6 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* URL */}
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-1">
            Website URL <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="https://example.com"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
            Website Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            placeholder="My Awesome Website"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Brief description of what this website offers..."
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500 resize-none"
          />
          <div className="text-right text-gray-500 text-xs mt-1">
            {description.length}/500
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Tags <span className="text-red-400">*</span>
          </label>
          <TagInput
            selectedTags={tags}
            onTagsChange={setTags}
            placeholder="Add relevant tags..."
          />
          <p className="text-gray-500 text-xs mt-1">
            Add at least one tag to help others find this site.
          </p>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Content Rating <span className="text-red-400">*</span>
          </label>
          <div className="flex gap-4">
            {(['safe', 'questionable', 'explicit'] as const).map((r) => (
              <label key={r} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  value={r}
                  checked={rating === r}
                  onChange={() => setRating(r)}
                  className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 focus:ring-blue-500"
                />
                <span className={`capitalize ${
                  r === 'safe' ? 'text-green-400' :
                  r === 'questionable' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {r}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading || tags.length === 0}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Website'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
