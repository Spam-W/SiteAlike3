import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TagInput } from '../components/tags/TagInput';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { userService } from '../services/userService';
import { useAuthStore } from '../store/authStore';
import type { UserProfile, Tag } from '@sitealike/shared';

export const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [blacklist, setBlacklist] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit state
  const [editUsername, setEditUsername] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileData, blacklistData] = await Promise.all([
          userService.getProfile(),
          userService.getBlacklist(),
        ]);
        setProfile(profileData);
        setBlacklist(blacklistData);
        setEditUsername(profileData.username);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveUsername = async () => {
    if (!editUsername.trim() || editUsername === profile?.username) {
      setIsEditing(false);
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const updated = await userService.updateProfile({ username: editUsername.trim() });
      setProfile(updated);
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Username updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update username' });
    } finally {
      setSaving(false);
    }
  };

  const handleBlacklistChange = async (tags: Tag[]) => {
    setSaving(true);
    setMessage(null);
    try {
      await userService.updateBlacklist(tags.map(t => t.id));
      setBlacklist(tags);
      setMessage({ type: 'success', text: 'Blacklist updated!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update blacklist' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">Profile Not Found</h2>
        <Link to="/" className="text-blue-400 hover:text-blue-300">
          Go back home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-gray-100">Your Profile</h1>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${
          message.type === 'success'
            ? 'bg-green-900/50 border border-green-700 text-green-200'
            : 'bg-red-900/50 border border-red-700 text-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Profile Info */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Account Information</h2>
        
        <div className="space-y-4">
          {/* Username */}
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-400">Username</label>
              {isEditing ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="px-3 py-1 bg-gray-700 border border-gray-600 rounded text-gray-100 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={handleSaveUsername}
                    disabled={saving}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => { setIsEditing(false); setEditUsername(profile.username); }}
                    className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-gray-100">{profile.username}</span>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-400">Email</label>
            <span className="text-gray-100">{user?.email}</span>
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-400">Role</label>
            <span className="text-gray-100 capitalize">{profile.role}</span>
          </div>

          {/* Member Since */}
          <div>
            <label className="block text-sm font-medium text-gray-400">Member Since</label>
            <span className="text-gray-100">
              {new Date(profile.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 text-center">
          <div className="text-2xl font-bold text-blue-400">{profile.stats?.submittedSites || 0}</div>
          <div className="text-gray-400 text-sm">Sites Submitted</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 text-center">
          <div className="text-2xl font-bold text-yellow-400">{profile.stats?.favorites || 0}</div>
          <div className="text-gray-400 text-sm">Favorites</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 text-center">
          <div className="text-2xl font-bold text-green-400">{profile.stats?.savedSearches || 0}</div>
          <div className="text-gray-400 text-sm">Saved Searches</div>
        </div>
      </div>

      {/* Blacklist */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-2">Blacklisted Tags</h2>
        <p className="text-gray-400 text-sm mb-4">
          Sites with these tags will be hidden from your search results.
        </p>
        <TagInput
          selectedTags={blacklist}
          onTagsChange={handleBlacklistChange}
          placeholder="Add tags to blacklist..."
        />
      </div>

      {/* Quick Links */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-100 mb-4">Quick Links</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/favorites"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg transition-colors"
          >
            My Favorites
          </Link>
          <Link
            to="/saved-searches"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg transition-colors"
          >
            Saved Searches
          </Link>
          <Link
            to="/submit"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg transition-colors"
          >
            Submit a Site
          </Link>
        </div>
      </div>
    </div>
  );
};
