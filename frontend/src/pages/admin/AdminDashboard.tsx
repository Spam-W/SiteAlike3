import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { api } from '../../services/api';

interface DashboardStats {
  overview: {
    totalUsers: number;
    totalSites: number;
    totalTags: number;
    pendingSites: number;
    newSitesThisWeek: number;
    newUsersThisWeek: number;
  };
  sitesByStatus: Record<string, number>;
  sitesByRating: Record<string, number>;
  topTags: Array<{
    name: string;
    category: string;
    usageCount: number;
  }>;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/stats');
        setStats(response.data.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!stats) {
    return <div className="text-gray-400">Failed to load dashboard</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-100">Admin Dashboard</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Total Users" value={stats.overview.totalUsers} color="blue" />
        <StatCard label="Total Sites" value={stats.overview.totalSites} color="green" />
        <StatCard label="Total Tags" value={stats.overview.totalTags} color="purple" />
        <StatCard
          label="Pending Review"
          value={stats.overview.pendingSites}
          color="yellow"
          link="/admin/sites?status=pending"
        />
        <StatCard label="New Sites (7d)" value={stats.overview.newSitesThisWeek} color="cyan" />
        <StatCard label="New Users (7d)" value={stats.overview.newUsersThisWeek} color="pink" />
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/sites?status=pending"
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
          >
            Review Pending Sites ({stats.overview.pendingSites})
          </Link>
          <Link
            to="/admin/tags"
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            Manage Tags
          </Link>
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Manage Users
          </Link>
        </div>
      </div>

      {/* Sites by Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Sites by Status</h2>
          <div className="space-y-3">
            {Object.entries(stats.sitesByStatus).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className="text-gray-300 capitalize">{status}</span>
                <span className="text-gray-100 font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Sites by Rating</h2>
          <div className="space-y-3">
            {Object.entries(stats.sitesByRating).map(([rating, count]) => (
              <div key={rating} className="flex items-center justify-between">
                <span className={`capitalize ${
                  rating === 'safe' ? 'text-green-400' :
                  rating === 'questionable' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {rating}
                </span>
                <span className="text-gray-100 font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Tags */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Top Tags</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {stats.topTags.map((tag) => (
            <div
              key={tag.name}
              className="bg-gray-700 rounded-lg p-3 text-center"
            >
              <div className="text-gray-100 font-medium">{tag.name}</div>
              <div className="text-gray-400 text-sm">{tag.usageCount} uses</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{
  label: string;
  value: number;
  color: string;
  link?: string;
}> = ({ label, value, color, link }) => {
  const colorClasses: Record<string, string> = {
    blue: 'text-blue-400',
    green: 'text-green-400',
    purple: 'text-purple-400',
    yellow: 'text-yellow-400',
    cyan: 'text-cyan-400',
    pink: 'text-pink-400',
  };

  const content = (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 text-center hover:border-gray-600 transition-colors">
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</div>
      <div className="text-gray-400 text-sm">{label}</div>
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
};
