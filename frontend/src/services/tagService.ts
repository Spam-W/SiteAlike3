import { Tag, TagCategory } from '@sitealike/shared';
import { api } from './api';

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
    const response = await api.get<ApiResponse<Tag[]>>('/tags', { params });
    return response.data;
  },

  // Search tags for autocomplete
  async searchTags(query: string, limit = 10): Promise<Tag[]> {
    const response = await api.get<ApiResponse<Tag[]>>('/tags/search', {
      params: { q: query, limit },
    });
    return response.data.data;
  },

  // Get single tag by slug
  async getTagBySlug(slug: string): Promise<Tag> {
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
