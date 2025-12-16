import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query, queryOne } from '../../services/database';
import { success, notFound, serverError } from '../../utils/response';

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const id = event.pathParameters?.id;
    
    if (!id) {
      return notFound('Site ID is required');
    }

    // Get site details
    const site = await queryOne<{
      id: string;
      url: string;
      title: string;
      description: string | null;
      screenshot_full_key: string | null;
      screenshot_thumb_key: string | null;
      status: string;
      rating: string;
      view_count: number;
      favorite_count: number;
      created_at: string;
      updated_at: string;
      submitted_by_id: string | null;
      submitted_by_username: string | null;
    }>(
      `SELECT 
        s.id, s.url, s.title, s.description,
        s.screenshot_full_key, s.screenshot_thumb_key,
        s.status, s.rating, s.view_count, s.favorite_count,
        s.created_at, s.updated_at,
        u.id as submitted_by_id, u.username as submitted_by_username
      FROM sites s
      LEFT JOIN users u ON s.submitted_by = u.id
      WHERE s.id = $1`,
      [id]
    );

    if (!site) {
      return notFound('Site not found');
    }

    // Increment view count
    await query(
      `UPDATE sites SET view_count = view_count + 1 WHERE id = $1`,
      [id]
    );

    // Get tags
    const tags = await query<{
      id: string;
      name: string;
      slug: string;
      category: string;
      usage_count: number;
    }>(
      `SELECT t.id, t.name, t.slug, t.category, t.usage_count
       FROM site_tags st
       JOIN tags t ON st.tag_id = t.id
       WHERE st.site_id = $1
       ORDER BY t.category, t.name`,
      [id]
    );

    const data = {
      id: site.id,
      url: site.url,
      title: site.title,
      description: site.description,
      screenshots: {
        full: site.screenshot_full_key,
        thumbnail: site.screenshot_thumb_key,
      },
      tags: tags.map(t => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        category: t.category,
        usageCount: t.usage_count,
      })),
      status: site.status,
      rating: site.rating,
      stats: {
        views: site.view_count + 1,
        favorites: site.favorite_count,
      },
      submittedBy: site.submitted_by_id ? {
        id: site.submitted_by_id,
        username: site.submitted_by_username,
      } : undefined,
      createdAt: site.created_at,
      updatedAt: site.updated_at,
    };

    return success(data);
  } catch (error) {
    console.error('Error fetching site:', error);
    return serverError();
  }
}
