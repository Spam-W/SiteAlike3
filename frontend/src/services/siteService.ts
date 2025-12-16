import { Site, SiteInput, SiteUpdateInput, SiteListItem } from '@sitealike/shared';
import { api, getScreenshotUrl } from './api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Transform site data to include full screenshot URLs
function transformSite(site: Site): Site {
  return {
    ...site,
    screenshotUrl: getScreenshotUrl(site.screenshotUrl),
    thumbnailUrl: getScreenshotUrl(site.thumbnailUrl),
  };
}

interface GetSitesParams {
  page?: number;
  limit?: number;
  sort?: string;
  q?: string;
  rating?: string;
  category?: string;
  status?: 'pending' | 'approved' | 'rejected';
}

export const siteService = {
  // Get sites with pagination
  async getSites(params?: GetSitesParams): Promise<ApiResponse<SiteListItem[]>> {
    const response = await api.get<ApiResponse<Site[]>>('/sites', { params });
    return {
      ...response.data,
      data: response.data.data.map(transformSite),
    };
  },

  // Get single site by ID
  async getSiteById(id: string): Promise<Site> {
    const response = await api.get<ApiResponse<Site>>(`/sites/${id}`);
    return transformSite(response.data.data);
  },

  // Create a new site
  async createSite(site: SiteInput): Promise<Site> {
    const response = await api.post<ApiResponse<Site>>('/sites', site);
    return transformSite(response.data.data);
  },

  // Update a site
  async updateSite(id: string, updates: SiteUpdateInput): Promise<Site> {
    const response = await api.put<ApiResponse<Site>>(`/sites/${id}`, updates);
    return transformSite(response.data.data);
  },

  // Delete a site
  async deleteSite(id: string): Promise<void> {
    await api.delete(`/sites/${id}`);
  },

  // Toggle favorite
  async toggleFavorite(id: string): Promise<{ isFavorited: boolean }> {
    const response = await api.post<ApiResponse<{ isFavorited: boolean }>>(`/sites/${id}/favorite`);
    return response.data.data;
  },

  // Add to favorites
  async addFavorite(id: string): Promise<void> {
    await api.post(`/sites/${id}/favorite`);
  },

  // Remove from favorites
  async removeFavorite(id: string): Promise<void> {
    await api.delete(`/sites/${id}/favorite`);
  },
};
