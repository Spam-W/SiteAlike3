import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Pagination } from '../../components/common/Pagination';
import { siteService } from '../../services/siteService';
import { api } from '../../services/api';
import type { SiteListItem } from '@sitealike/shared';

export const AdminSites: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sites, setSites] = useState<SiteListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const status = searchParams.get('status') || '';
  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 20;

  const fetchSites = useCallback(async () => {
    setLoading(true);
    try {
      const response = await siteService.getSites({
        status: status as 'pending' | 'approved' | 'rejected' | undefined,
        q: search || undefined,
        page,
        limit,
      });
      setSites(response.data);
      setTotal(response.meta?.total || 0);
    } catch (error) {
      console.error('Error fetching sites:', error);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    fetchSites();
  }, [fetchSites]);

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    if (updates.status !== undefined || updates.search !== undefined) {
      params.delete('page');
    }
    setSearchParams(params);
  };

  const handleAction = async (siteId: string, action: 'approve' | 'reject' | 'delete') => {
    setActionLoading(siteId);
    try {
      if (action === 'approve') {
        await api.patch(`/sites/${siteId}`, { status: 'approved' });
      } else if (action === 'reject') {
        await api.patch(`/sites/${siteId}`, { status: 'rejected' });
      } else if (action === 'delete') {
        if (window.confirm('Are you sure you want to delete this site?')) {
          await api.delete(`/sites/${siteId}`);
        } else {
          setActionLoading(null);
          return;
        }
      }
      fetchSites();
    } catch (error) {
      console.error('Error performing action:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-100">Manage Sites</h1>
        <span className="text-gray-400">{total} sites</span>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex flex-wrap gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => updateParams({ search: e.target.value })}
            placeholder="Search sites..."
            className="flex-1 min-w-48 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
          <select
            value={status}
            onChange={(e) => updateParams({ status: e.target.value })}
            className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Sites Table */}
      {loading ? (
        <LoadingSpinner />
      ) : sites.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No sites found.</div>
      ) : (
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Site</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">URL</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Rating</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Tags</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {sites.map((site) => (
                <tr key={site.id} className="hover:bg-gray-750">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {site.thumbnailUrl ? (
                        <img
                          src={site.thumbnailUrl}
                          alt=""
                          className="w-12 h-8 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-8 bg-gray-700 rounded" />
                      )}
                      <span className="text-gray-100 font-medium">{site.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm truncate block max-w-48"
                    >
                      {site.url}
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={site.status} />
                  </td>
                  <td className="px-4 py-3">
                    <RatingBadge rating={site.rating} />
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-sm">
                    {site.tagCount} tags
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {site.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAction(site.id, 'approve')}
                            disabled={actionLoading === site.id}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleAction(site.id, 'reject')}
                            disabled={actionLoading === site.id}
                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleAction(site.id, 'delete')}
                        disabled={actionLoading === site.id}
                        className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white text-sm rounded transition-colors disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(p) => updateParams({ page: p.toString() })}
        />
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-600',
    approved: 'bg-green-600',
    rejected: 'bg-red-600',
  };
  return (
    <span className={`px-2 py-1 text-white text-xs rounded ${colors[status] || 'bg-gray-600'}`}>
      {status}
    </span>
  );
};

const RatingBadge: React.FC<{ rating: string }> = ({ rating }) => {
  const colors: Record<string, string> = {
    safe: 'text-green-400',
    questionable: 'text-yellow-400',
    explicit: 'text-red-400',
  };
  return <span className={`text-sm ${colors[rating]}`}>{rating}</span>;
};
