import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { query, queryOne, withTransaction } from '../../services/database';
import { sqsService } from '../../services/sqsService';
import { requireAuth } from '../../middleware/auth';
import { created, badRequest, conflict, serverError, unauthorized, forbidden } from '../../utils/response';

const createSiteSchema = z.object({
  url: z.string().url('Invalid URL format'),
  title: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
  tags: z.array(z.string()).min(1, 'At least one tag is required').max(30),
  rating: z.enum(['safe', 'questionable', 'explicit']).default('safe'),
});

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    // Authenticate user
    let user;
    try {
      user = await requireAuth(event);
    } catch (e) {
      const err = e as Error;
      if (err.message === 'UNAUTHORIZED') return unauthorized();
      if (err.message === 'FORBIDDEN') return forbidden();
      throw e;
    }

    // Parse and validate body
    const body = JSON.parse(event.body || '{}');
    const validation = createSiteSchema.safeParse(body);
    
    if (!validation.success) {
      return badRequest('Validation failed', 
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const { url, title, description, tags, rating } = validation.data;

    // Check if URL already exists
    const existing = await queryOne<{ id: string }>(
      'SELECT id FROM sites WHERE url = $1',
      [url]
    );
    
    if (existing) {
      return conflict('A site with this URL already exists');
    }

    // Create site with tags in a transaction
    const site = await withTransaction(async (client) => {
      // Insert site
      const siteResult = await client.query(
        `INSERT INTO sites (url, title, description, rating, submitted_by, status)
         VALUES ($1, $2, $3, $4, $5, 'pending')
         RETURNING id, url, title, description, rating, status, 
                   view_count, favorite_count, created_at, updated_at`,
        [url, title, description || null, rating, user.id]
      );
      const newSite = siteResult.rows[0];

      // Get tag IDs for the given slugs
      const tagResult = await client.query(
        'SELECT id, slug FROM tags WHERE slug = ANY($1)',
        [tags]
      );
      const validTags = tagResult.rows;

      // Insert site-tag relationships
      for (const tag of validTags) {
        await client.query(
          'INSERT INTO site_tags (site_id, tag_id, added_by) VALUES ($1, $2, $3)',
          [newSite.id, tag.id, user.id]
        );
      }

      return {
        ...newSite,
        tags: validTags,
      };
    });

    // Queue screenshot capture
    await sqsService.queueScreenshot(site.id, url);

    const data = {
      id: site.id,
      url: site.url,
      title: site.title,
      description: site.description,
      screenshots: {
        full: null,
        thumbnail: null,
      },
      tags: site.tags.map((t: { id: string; slug: string }) => ({
        id: t.id,
        slug: t.slug,
      })),
      status: site.status,
      rating: site.rating,
      stats: {
        views: site.view_count,
        favorites: site.favorite_count,
      },
      submittedBy: {
        id: user.id,
        username: user.username,
      },
      createdAt: site.created_at,
      updatedAt: site.updated_at,
    };

    return created(data);
  } catch (error) {
    console.error('Error creating site:', error);
    return serverError();
  }
}
