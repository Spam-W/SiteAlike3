import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { queryOne } from '../../services/database';
import { requireAdmin } from '../../middleware/auth';
import { created, badRequest, conflict, serverError, unauthorized, forbidden } from '../../utils/response';

const createTagSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum(['general', 'technology', 'industry', 'style', 'meta']),
  description: z.string().max(500).optional(),
  aliases: z.array(z.string().max(100)).max(10).optional(),
});

// Generate URL-friendly slug from name
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    // Only admins/moderators can create tags
    let user;
    try {
      user = await requireAdmin(event);
    } catch (e) {
      const err = e as Error;
      if (err.message === 'UNAUTHORIZED') return unauthorized();
      if (err.message === 'FORBIDDEN') return forbidden();
      throw e;
    }

    const body = JSON.parse(event.body || '{}');
    const validation = createTagSchema.safeParse(body);

    if (!validation.success) {
      return badRequest('Validation failed',
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const { name, category, description, aliases } = validation.data;
    const slug = slugify(name);

    // Check if tag already exists
    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM tags WHERE slug = $1 OR name = $2',
      [slug, name]
    );

    if (existing) {
      return conflict('A tag with this name already exists');
    }

    // Create tag
    const tag = await queryOne<{
      id: string;
      name: string;
      slug: string;
      category: string;
      description: string | null;
      aliases: string[];
      usage_count: number;
      created_at: string;
    }>(
      `INSERT INTO tags (name, slug, category, description, aliases, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, slug, category, description, aliases, usage_count, created_at`,
      [name, slug, category, description || null, aliases || [], user.id]
    );

    const data = {
      id: tag!.id,
      name: tag!.name,
      slug: tag!.slug,
      category: tag!.category,
      description: tag!.description,
      aliases: tag!.aliases || [],
      usageCount: tag!.usage_count,
      createdAt: tag!.created_at,
    };

    return created(data);
  } catch (error) {
    console.error('Error creating tag:', error);
    return serverError();
  }
}
