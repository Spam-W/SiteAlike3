import { Site, SiteInput, SiteUpdateInput, SiteListItem } from '@sitealike/shared';
import { api, getScreenshotUrl } from './api';
import { mockSites, USE_MOCK_DATA } from './mockData';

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
    if (USE_MOCK_DATA) {
      const page = params?.page || 1;
      const limit = params?.limit || 24;
      let filteredSites = [...mockSites];
      
      // Filter by query - supports multiple tags, exclusions (-tag), and fuzzy (~tag)
      if (params?.q) {
        const terms = params.q.toLowerCase().split(/\s+/).filter(t => t.length > 0);
        const includeTags: string[] = [];
        const excludeTags: string[] = [];
        const fuzzyTags: string[] = [];
        
        for (const term of terms) {
          if (term.startsWith('-')) {
            excludeTags.push(term.slice(1));
          } else if (term.startsWith('~')) {
            fuzzyTags.push(term.slice(1));
          } else {
            includeTags.push(term);
          }
        }
        
        filteredSites = filteredSites.filter(site => {
          const siteTags = site.tags.map(t => t.name.toLowerCase());
          const siteTagSlugs = site.tags.map(t => (t.slug || t.name).toLowerCase());
          const allTagVariants = [...siteTags, ...siteTagSlugs];
          
          // All include tags must match (AND logic)
          const includeMatch = includeTags.length === 0 || includeTags.every(tag =>
            allTagVariants.some(st => st.includes(tag)) ||
            site.title.toLowerCase().includes(tag)
          );
          
          // None of exclude tags should match
          const excludeMatch = excludeTags.every(tag =>
            !allTagVariants.some(st => st.includes(tag)) &&
            !site.title.toLowerCase().includes(tag)
          );
          
          // At least one fuzzy tag should match (OR logic) - optional
          const fuzzyMatch = fuzzyTags.length === 0 || fuzzyTags.some(tag =>
            allTagVariants.some(st => st.includes(tag)) ||
            site.title.toLowerCase().includes(tag)
          );
          
          return includeMatch && excludeMatch && fuzzyMatch;
        });
      }
      
      const total = filteredSites.length;
      const start = (page - 1) * limit;
      const paginatedSites = filteredSites.slice(start, start + limit);
      
      return {
        success: true,
        data: paginatedSites,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    }
    
    const response = await api.get<ApiResponse<Site[]>>('/sites', { params });
    return {
      ...response.data,
      data: response.data.data.map(transformSite),
    };
  },

  // Get single site by ID
  async getSiteById(id: string): Promise<Site> {
    if (USE_MOCK_DATA) {
      const site = mockSites.find(s => s.id === id);
      if (!site) throw new Error('Site not found');
      return site;
    }
    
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
