import { UserProfile, UserPreferences, Tag } from '@sitealike/shared';
import { api } from './api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface SavedSearch {
  id: string;
  name: string;
  query: string;
  createdAt: string;
}

export const userService = {
  // Get current user's profile
  async getProfile(token?: string): Promise<UserProfile> {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await api.get<ApiResponse<UserProfile>>('/users/me', config);
    return response.data.data;
  },

  // Update profile
  async updateProfile(updates: { username?: string; avatarUrl?: string }): Promise<UserProfile> {
    const response = await api.put<ApiResponse<UserProfile>>('/users/me', updates);
    return response.data.data;
  },

  // Get blacklisted tags
  async getBlacklist(): Promise<Tag[]> {
    const response = await api.get<ApiResponse<Tag[]>>('/users/me/blacklist');
    return response.data.data;
  },

  // Update blacklist
  async updateBlacklist(tagIds: string[]): Promise<Tag[]> {
    const response = await api.put<ApiResponse<Tag[]>>('/users/me/blacklist', { tagIds });
    return response.data.data;
  },

  // Get preferences
  async getPreferences(): Promise<UserPreferences> {
    const response = await api.get<ApiResponse<UserPreferences>>('/users/me/preferences');
    return response.data.data;
  },

  // Update preferences
  async updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    const response = await api.put<ApiResponse<UserPreferences>>('/users/me/preferences', prefs);
    return response.data.data;
  },

  // Saved searches
  async getSavedSearches(): Promise<SavedSearch[]> {
    const response = await api.get<ApiResponse<SavedSearch[]>>('/search/saved');
    return response.data.data;
  },

  async createSavedSearch(search: { name: string; query: string }): Promise<SavedSearch> {
    const response = await api.post<ApiResponse<SavedSearch>>('/search/saved', search);
    return response.data.data;
  },

  async deleteSavedSearch(id: string): Promise<void> {
    await api.delete(`/search/saved/${id}`);
  },
};
