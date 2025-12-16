import { UserProfile, UserPreferences, Tag } from '@sitealike/shared';
import { api } from './api';
import { mockUserProfile, mockTags, USE_MOCK_DATA } from './mockData';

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
    if (USE_MOCK_DATA) {
      return mockUserProfile as UserProfile;
    }
    
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await api.get<ApiResponse<UserProfile>>('/users/me', config);
    return response.data.data;
  },

  // Update profile
  async updateProfile(updates: { username?: string; avatarUrl?: string }): Promise<UserProfile> {
    if (USE_MOCK_DATA) {
      return { ...mockUserProfile, ...updates } as UserProfile;
    }
    
    const response = await api.put<ApiResponse<UserProfile>>('/users/me', updates);
    return response.data.data;
  },

  // Get blacklisted tags
  async getBlacklist(): Promise<Tag[]> {
    if (USE_MOCK_DATA) {
      return [mockTags[5], mockTags[6]]; // Return some mock blacklisted tags
    }
    
    const response = await api.get<ApiResponse<Tag[]>>('/users/me/blacklist');
    return response.data.data;
  },

  // Update blacklist
  async updateBlacklist(tagIds: string[]): Promise<Tag[]> {
    if (USE_MOCK_DATA) {
      return mockTags.filter(t => tagIds.includes(t.id));
    }
    
    const response = await api.put<ApiResponse<Tag[]>>('/users/me/blacklist', { tagIds });
    return response.data.data;
  },

  // Get preferences
  async getPreferences(): Promise<UserPreferences> {
    if (USE_MOCK_DATA) {
      return {
        theme: 'dark',
        defaultRating: 'safe',
        postsPerPage: 24,
        showBlacklistedCount: false,
      };
    }
    
    const response = await api.get<ApiResponse<UserPreferences>>('/users/me/preferences');
    return response.data.data;
  },

  // Update preferences
  async updatePreferences(prefs: Partial<UserPreferences>): Promise<UserPreferences> {
    if (USE_MOCK_DATA) {
      return {
        theme: 'dark',
        defaultRating: 'safe',
        postsPerPage: 24,
        showBlacklistedCount: false,
        ...prefs,
      };
    }
    
    const response = await api.put<ApiResponse<UserPreferences>>('/users/me/preferences', prefs);
    return response.data.data;
  },

  // Saved searches
  async getSavedSearches(): Promise<SavedSearch[]> {
    if (USE_MOCK_DATA) {
      return [
        { id: '1', name: 'React Sites', query: 'react typescript', createdAt: '2024-01-15' },
        { id: '2', name: 'E-commerce', query: 'e-commerce saas', createdAt: '2024-02-10' },
      ];
    }
    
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
