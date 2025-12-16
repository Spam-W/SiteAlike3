import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteGrid } from '../components/sites/SiteGrid';
import { TagList } from '../components/tags/TagList';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { siteService } from '../services/siteService';
import { tagService } from '../services/tagService';
import type { SiteListItem, Tag } from '@sitealike/shared';

export const HomePage: React.FC = () => {
  const [recentSites, setRecentSites] = useState<SiteListItem[]>([]);
  const [popularTags, setPopularTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sitesRes, tagsRes] = await Promise.all([
          siteService.getSites({ limit: 12, sort: 'newest' }),
          tagService.getTags({ limit: 30, sort: 'popular' }),
        ]);
        setRecentSites(sitesRes.data);
        setPopularTags(tagsRes.data);
      } catch (error) {
        console.error('Error fetching home page data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="text-center py-12 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700">
        <h1 className="text-4xl font-bold text-white mb-4">
          Discover Amazing Websites
        </h1>
        <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
          A curated collection of websites tagged and organized for easy discovery.
          Search by tags, explore categories, and find your next favorite site.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/search"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Start Exploring
          </Link>
          <Link
            to="/submit"
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
          >
            Submit a Site
          </Link>
        </div>
      </section>

      {/* Popular Tags */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-100">Popular Tags</h2>
          <Link
            to="/tags"
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            View all tags →
          </Link>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <TagList tags={popularTags} />
        </div>
      </section>

      {/* Recent Sites */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-100">Recently Added</h2>
          <Link
            to="/search?sort=newest"
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            View more →
          </Link>
        </div>
        <SiteGrid sites={recentSites} />
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="text-3xl font-bold text-blue-400">50+</div>
          <div className="text-gray-400 mt-1">Curated Websites</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="text-3xl font-bold text-green-400">100+</div>
          <div className="text-gray-400 mt-1">Unique Tags</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="text-3xl font-bold text-purple-400">10+</div>
          <div className="text-gray-400 mt-1">Categories</div>
        </div>
      </section>
    </div>
  );
};
