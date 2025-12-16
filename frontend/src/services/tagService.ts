import { Tag, TagCategory } from '@sitealike/shared';
import { api } from './api';
import { mockTags, USE_MOCK_DATA } from './mockData';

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

interface GetTagsParams {
  category?: TagCategory;
  sort?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const tagService = {
  // Get all tags with optional filtering
  async getTags(params?: GetTagsParams): Promise<ApiResponse<Tag[]>> {
    if (USE_MOCK_DATA) {
      let filteredTags = [...mockTags];
      
      if (params?.category) {
        filteredTags = filteredTags.filter(t => t.category === params.category);
      }
      if (params?.search) {
        const search = params.search.toLowerCase();
        filteredTags = filteredTags.filter(t => t.name.toLowerCase().includes(search));
      }
      
      // Sort
      if (params?.sort === 'popular') {
        filteredTags.sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
      } else if (params?.sort === 'name') {
        filteredTags.sort((a, b) => a.name.localeCompare(b.name));
      }
      
      const page = params?.page || 1;
      const limit = params?.limit || 50;
      const total = filteredTags.length;
      const start = (page - 1) * limit;
      
      return {
        success: true,
        data: filteredTags.slice(start, start + limit),
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    }
    
    const response = await api.get<ApiResponse<Tag[]>>('/tags', { params });
    return response.data;
  },

  // Search tags for autocomplete
  async searchTags(query: string, limit = 10): Promise<Tag[]> {
    if (USE_MOCK_DATA) {
      const q = query.toLowerCase();
      return mockTags
        .filter(t => t.name.toLowerCase().includes(q))
        .slice(0, limit);
    }
    
    const response = await api.get<ApiResponse<Tag[]>>('/tags/search', {
      params: { q: query, limit },
    });
    return response.data.data;
  },

  // Get single tag by slug
  async getTagBySlug(slug: string): Promise<Tag> {
    if (USE_MOCK_DATA) {
      const tag = mockTags.find(t => t.slug === slug);
      if (!tag) throw new Error('Tag not found');
      return tag;
    }
    
    const response = await api.get<ApiResponse<Tag>>(`/tags/${slug}`);
    return response.data.data;
  },

  // Create a new tag (admin only)
  async createTag(tag: { name: string; category: string; description?: string; aliases?: string[] }): Promise<Tag> {
    const response = await api.post<ApiResponse<Tag>>('/tags', tag);
    return response.data.data;
  },

  // Update a tag (admin only)
  async updateTag(slug: string, updates: Partial<Tag>): Promise<Tag> {
    const response = await api.put<ApiResponse<Tag>>(`/tags/${slug}`, updates);
    return response.data.data;
  },

  // Delete a tag (admin only)
  async deleteTag(slug: string): Promise<void> {
    await api.delete(`/tags/${slug}`);
  },
};
