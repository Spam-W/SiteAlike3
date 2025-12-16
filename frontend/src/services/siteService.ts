import { Site, SiteInput, SiteUpdateInput } from '@shared/site';
import { SearchParams } from '@shared/search';
import { ApiResponse } from '@shared/api';
import { api, getScreenshotUrl } from './api';

// Transform site data to include full screenshot URLs
function transformSite(site: Site): Site {
  return {
    ...site,
    screenshots: {
      full: getScreenshotUrl(site.screenshots.full),
      thumbnail: getScreenshotUrl(site.screenshots.thumbnail),
    },
  };
}

export const siteService = {
  // Get sites with pagination
  async getSites(params?: { page?: number; limit?: number; sort?: string }): Promise<ApiResponse<Site[]>> {
    const response = await api.get<ApiResponse<Site[]>>('/api/sites', { params });
    return {
      ...response.data,
      data: response.data.data.map(transformSite),
    };
  },

  // Search sites by tags
  async searchSites(params: SearchParams): Promise<ApiResponse<Site[]>> {
    const response = await api.get<ApiResponse<Site[]>>('/api/search', { params });
    return {
      ...response.data,
      data: response.data.data.map(transformSite),
    };
  },

  // Get single site by ID
  async getSiteById(id: string): Promise<Site> {
    const response = await api.get<ApiResponse<Site>>(`/api/sites/${id}`);
    return transformSite(response.data.data);
  },

  // Create a new site
  async createSite(site: SiteInput): Promise<Site> {
    const response = await api.post<ApiResponse<Site>>('/api/sites', site);
    return transformSite(response.data.data);
  },

  // Update a site
  async updateSite(id: string, updates: SiteUpdateInput): Promise<Site> {
    const response = await api.put<ApiResponse<Site>>(`/api/sites/${id}`, updates);
    return transformSite(response.data.data);
  },

  // Delete a site
  async deleteSite(id: string): Promise<void> {
    await api.delete(`/api/sites/${id}`);
  },

  // Toggle favorite
  async toggleFavorite(id: string): Promise<{ isFavorited: boolean }> {
    const response = await api.post<ApiResponse<{ isFavorited: boolean }>>(`/api/sites/${id}/favorite`);
    return response.data.data;
  },
};
