import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { parseSearchQuery, buildSearchSQL } from '../../utils/searchParser';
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
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const q = event.queryStringParameters?.q || '';
    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = Math.min(parseInt(event.queryStringParameters?.limit || '20'), 100);
    const sort = event.queryStringParameters?.sort || 'newest';
    const rating = event.queryStringParameters?.rating || 'safe';
    const offset = (page - 1) * limit;

    // Parse the search query
    const parsed = parseSearchQuery(q);
    
    // Add rating filter if not already specified
    if (rating !== 'all' && !parsed.metaFilters.some(f => f.key === 'rating')) {
      parsed.metaFilters.push({ key: 'rating', value: rating });
    }

    // Build SQL conditions
    const { whereClause, params } = buildSearchSQL(parsed);
    
    // Add status filter
    const statusCondition = "s.status = 'active'";
    const fullWhereClause = `${statusCondition} AND (${whereClause})`;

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
      `SELECT COUNT(DISTINCT s.id) as count 
       FROM sites s 
       WHERE ${fullWhereClause}`,
      params
    );
    const total = parseInt(countResult[0].count);

    // Get sites
    const sites = await query<SiteRow>(
      `SELECT DISTINCT
        s.id, s.url, s.title, s.description,
        s.screenshot_full_key, s.screenshot_thumb_key,
        s.status, s.rating, s.view_count, s.favorite_count,
        s.created_at, s.updated_at
      FROM sites s
      WHERE ${fullWhereClause}
      ORDER BY ${orderBy}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    // Get tags for all returned sites
    const siteIds = sites.map(s => s.id);
    let siteTags: Record<string, Array<{ id: string; name: string; slug: string; category: string }>> = {};

    if (siteIds.length > 0) {
      const tags = await query<{ site_id: string; id: string; name: string; slug: string; category: string }>(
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
      }, {} as typeof siteTags);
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
    console.error('Error searching sites:', error);
    return serverError();
  }
}
