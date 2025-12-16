import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { TagList } from '../components/tags/TagList';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { siteService } from '../services/siteService';
import { useAuthStore } from '../store/authStore';
import type { Site } from '@sitealike/shared';

export const SiteDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetchSite = async () => {
      if (!id) return;
      try {
        const data = await siteService.getSiteById(id);
        setSite(data);
      } catch (err) {
        setError('Site not found');
        console.error('Error fetching site:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSite();
  }, [id]);

  const handleFavorite = async () => {
    if (!site || !isAuthenticated) return;
    try {
      if (isFavorited) {
        await siteService.removeFavorite(site.id);
      } else {
        await siteService.addFavorite(site.id);
      }
      setIsFavorited(!isFavorited);
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !site) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">Site Not Found</h2>
        <p className="text-gray-400 mb-6">{error || 'The requested site could not be found.'}</p>
        <Link
          to="/search"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
        >
          Back to Search
        </Link>
      </div>
    );
  }

  const ratingColors = {
    safe: 'bg-green-600',
    questionable: 'bg-yellow-600',
    explicit: 'bg-red-600',
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">{site.name}</h1>
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-blue-300 break-all"
          >
            {site.url} ↗
          </a>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded text-white text-sm ${ratingColors[site.rating]}`}>
            {site.rating}
          </span>
          {isAuthenticated && (
            <button
              onClick={handleFavorite}
              className={`p-2 rounded-lg transition-colors ${
                isFavorited
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <svg className="w-5 h-5" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Screenshot */}
      <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
        {site.screenshotUrl ? (
          <img
            src={site.screenshotUrl}
            alt={`Screenshot of ${site.name}`}
            className="w-full h-auto"
          />
        ) : (
          <div className="w-full h-64 flex items-center justify-center bg-gray-900 text-gray-500">
            No screenshot available
          </div>
        )}
      </div>

      {/* Description */}
      {site.description && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-gray-100 mb-3">Description</h2>
          <p className="text-gray-300 whitespace-pre-wrap">{site.description}</p>
        </div>
      )}

      {/* Tags */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-3">Tags</h2>
        {site.tags && site.tags.length > 0 ? (
          <TagList tags={site.tags} />
        ) : (
          <p className="text-gray-500">No tags</p>
        )}
      </div>

      {/* Meta Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-gray-500">Added</div>
          <div className="text-gray-200">
            {new Date(site.createdAt).toLocaleDateString()}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-gray-500">Views</div>
          <div className="text-gray-200">{site.viewCount || 0}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-gray-500">Favorites</div>
          <div className="text-gray-200">{site.favoritesCount || 0}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-gray-500">Status</div>
          <div className="text-gray-200 capitalize">{site.status}</div>
        </div>
      </div>

      {/* Back Link */}
      <div className="pt-4">
        <Link
          to="/search"
          className="text-blue-400 hover:text-blue-300"
        >
          ← Back to search
        </Link>
      </div>
    </div>
  );
};
