import { UserProfile, UserPreferences } from '@shared/user';
import { SavedSearch, SavedSearchInput } from '@shared/search';
import { ApiResponse } from '@shared/api';
import { api } from './api';

export const userService = {
  // Get current user's profile
  async getProfile(token?: string): Promise<UserProfile> {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await api.get<ApiResponse<UserProfile>>('/api/users/me', config);
    return response.data.data;
  },

  // Update profile
  async updateProfile(updates: { username?: string; avatarUrl?: string }): Promise<UserProfile> {
    const response = await api.put<ApiResponse<UserProfile>>('/api/users/me', updates);
    return response.data.data;
  },

  // Get blacklisted tags
  async getBlacklist(): Promise<string[]> {
    const response = await api.get<ApiResponse<string[]>>('/api/users/me/blacklist');
    return response.data.data;
  },

  // Update blacklist
  async updateBlacklist(tags: string[]): Promise<string[]> {
    const response = await api.put<ApiResponse<string[]>>('/api/users/me/blacklist', { tags });
    return response.data.data;
  },

  // Get preferences
  async getPreferences(): Promise<UserPreferences> {
    const response = await api.get<ApiResponse<UserPreferences>>('/api/users/me/preferences');
    return response.data.data;
  },

  // Update preferences
  async updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    const response = await api.put<ApiResponse<UserPreferences>>('/api/users/me/preferences', prefs);
    return response.data.data;
  },

  // Saved searches
  async getSavedSearches(): Promise<SavedSearch[]> {
    const response = await api.get<ApiResponse<SavedSearch[]>>('/api/search/saved');
    return response.data.data;
  },

  async createSavedSearch(search: SavedSearchInput): Promise<SavedSearch> {
    const response = await api.post<ApiResponse<SavedSearch>>('/api/search/saved', search);
    return response.data.data;
  },

  async deleteSavedSearch(id: string): Promise<void> {
    await api.delete(`/api/search/saved/${id}`);
  },
};
