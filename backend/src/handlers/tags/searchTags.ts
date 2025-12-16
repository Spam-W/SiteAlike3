import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { success, badRequest, serverError } from '../../utils/response';

interface TagRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  aliases: string[];
  usage_count: number;
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    const q = event.queryStringParameters?.q || '';
    const limit = Math.min(parseInt(event.queryStringParameters?.limit || '10'), 50);

    if (q.length < 1) {
      return badRequest('Query must be at least 1 character');
    }

    // Use trigram similarity for fuzzy matching, fallback to prefix match
    // Order by usage count to show most popular tags first
    const tags = await query<TagRow>(
      `SELECT id, name, slug, category, aliases, usage_count
       FROM tags
       WHERE name ILIKE $1 
          OR slug ILIKE $1
          OR EXISTS (SELECT 1 FROM unnest(aliases) AS alias WHERE alias ILIKE $1)
       ORDER BY 
         CASE WHEN name ILIKE $2 THEN 0 ELSE 1 END,
         usage_count DESC,
         name ASC
       LIMIT $3`,
      [`%${q}%`, `${q}%`, limit]
    );

    const data = tags.map(tag => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      category: tag.category,
      aliases: tag.aliases || [],
      usageCount: tag.usage_count,
    }));

    return success(data);
  } catch (error) {
    console.error('Error searching tags:', error);
    return serverError();
  }
}
