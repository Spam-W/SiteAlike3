import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { success, serverError } from '../../utils/response';

interface SiteRow {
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
}

interface TagRow {
  id: string;
  name: string;
  slug: string;
  category: string;
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = Math.min(parseInt(event.queryStringParameters?.limit || '20'), 100);
    const sort = event.queryStringParameters?.sort || 'newest';
    const offset = (page - 1) * limit;

    // Build ORDER BY clause
    let orderBy = 's.created_at DESC';
    switch (sort) {
      case 'oldest':
        orderBy = 's.created_at ASC';
        break;
      case 'popular':
        orderBy = 's.favorite_count DESC, s.created_at DESC';
        break;
      case 'views':
        orderBy = 's.view_count DESC, s.created_at DESC';
        break;
      case 'random':
        orderBy = 'RANDOM()';
        break;
    }

    // Get total count
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) as count FROM sites s WHERE s.status = 'active'`
    );
    const total = parseInt(countResult[0].count);

    // Get sites with submitter info
    const sites = await query<SiteRow>(
      `SELECT 
        s.id, s.url, s.title, s.description,
        s.screenshot_full_key, s.screenshot_thumb_key,
        s.status, s.rating, s.view_count, s.favorite_count,
        s.created_at, s.updated_at,
        u.id as submitted_by_id, u.username as submitted_by_username
      FROM sites s
      LEFT JOIN users u ON s.submitted_by = u.id
      WHERE s.status = 'active'
      ORDER BY ${orderBy}
      LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    // Get tags for each site
    const siteIds = sites.map(s => s.id);
    let siteTags: Record<string, TagRow[]> = {};
    
    if (siteIds.length > 0) {
      const tags = await query<TagRow & { site_id: string }>(
        `SELECT st.site_id, t.id, t.name, t.slug, t.category
         FROM site_tags st
         JOIN tags t ON st.tag_id = t.id
         WHERE st.site_id = ANY($1)`,
        [siteIds]
      );
      
      siteTags = tags.reduce((acc, tag) => {
        if (!acc[tag.site_id]) acc[tag.site_id] = [];
        acc[tag.site_id].push({
          id: tag.id,
          name: tag.name,
          slug: tag.slug,
          category: tag.category,
        });
        return acc;
      }, {} as Record<string, TagRow[]>);
    }

    // Transform response
    const data = sites.map(site => ({
      id: site.id,
      url: site.url,
      title: site.title,
      description: site.description,
      screenshots: {
        full: site.screenshot_full_key,
        thumbnail: site.screenshot_thumb_key,
      },
      tags: siteTags[site.id] || [],
      status: site.status,
      rating: site.rating,
      stats: {
        views: site.view_count,
        favorites: site.favorite_count,
      },
      submittedBy: site.submitted_by_id ? {
        id: site.submitted_by_id,
        username: site.submitted_by_username,
      } : undefined,
      createdAt: site.created_at,
      updatedAt: site.updated_at,
    }));

    return success(data, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching sites:', error);
    return serverError();
  }
}
