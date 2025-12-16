import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { success, serverError } from '../../utils/response';

interface TagRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  aliases: string[];
  usage_count: number;
  created_at: string;
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const category = event.queryStringParameters?.category;
    const sort = event.queryStringParameters?.sort || 'popular';

    // Build query
    let whereClause = '';
    const params: unknown[] = [];

    if (category) {
      whereClause = 'WHERE category = $1';
      params.push(category);
    }

    let orderBy = 'usage_count DESC, name ASC';
    if (sort === 'alphabetical') {
      orderBy = 'name ASC';
    } else if (sort === 'newest') {
      orderBy = 'created_at DESC';
    }

    const tags = await query<TagRow>(
      `SELECT id, name, slug, category, description, aliases, usage_count, created_at
       FROM tags
       ${whereClause}
       ORDER BY ${orderBy}`,
      params
    );

    const data = tags.map(tag => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      category: tag.category,
      description: tag.description,
      aliases: tag.aliases || [],
      usageCount: tag.usage_count,
      createdAt: tag.created_at,
    }));

    return success(data);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return serverError();
  }
}
