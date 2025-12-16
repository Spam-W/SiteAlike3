import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { query, queryOne, withTransaction } from '../../services/database';
import { requireAuth } from '../../middleware/auth';
import { success, badRequest, notFound, forbidden, serverError, unauthorized } from '../../utils/response';

const updateSiteSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional(),
  tags: z.array(z.string()).min(1).max(30).optional(),
  status: z.enum(['pending', 'active', 'flagged', 'deleted']).optional(),
  rating: z.enum(['safe', 'questionable', 'explicit']).optional(),
});

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    let user;
    try {
      user = await requireAuth(event);
    } catch (e) {
      const err = e as Error;
      if (err.message === 'UNAUTHORIZED') return unauthorized();
      if (err.message === 'FORBIDDEN') return forbidden();
      throw e;
    }

    const id = event.pathParameters?.id;
    if (!id) {
      return notFound('Site ID is required');
    }

    // Check if site exists and get owner
    const site = await queryOne<{ id: string; submitted_by: string }>(
      'SELECT id, submitted_by FROM sites WHERE id = $1',
      [id]
    );

    if (!site) {
      return notFound('Site not found');
    }

    // Check permissions: owner, moderator, or admin can update
    const isOwner = site.submitted_by === user.id;
    const isAdmin = user.role === 'admin' || user.role === 'moderator';
    
    if (!isOwner && !isAdmin) {
      return forbidden('You can only edit your own submissions');
    }

    // Parse and validate body
    const body = JSON.parse(event.body || '{}');
    const validation = updateSiteSchema.safeParse(body);
    
    if (!validation.success) {
      return badRequest('Validation failed',
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const updates = validation.data;

    // Only admins can change status
    if (updates.status && !isAdmin) {
      delete updates.status;
    }

    // Build update query
    const setClauses: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (updates.title !== undefined) {
      setClauses.push(`title = $${paramIndex++}`);
      params.push(updates.title);
    }
    if (updates.description !== undefined) {
      setClauses.push(`description = $${paramIndex++}`);
      params.push(updates.description);
    }
    if (updates.status !== undefined) {
      setClauses.push(`status = $${paramIndex++}`);
      params.push(updates.status);
    }
    if (updates.rating !== undefined) {
      setClauses.push(`rating = $${paramIndex++}`);
      params.push(updates.rating);
    }

    let updatedSite;

    if (updates.tags) {
      // Update tags in transaction
      updatedSite = await withTransaction(async (client) => {
        // Update site fields if any
        if (setClauses.length > 0) {
          params.push(id);
          await client.query(
            `UPDATE sites SET ${setClauses.join(', ')}, updated_at = NOW() WHERE id = $${paramIndex}`,
            params
          );
        }

        // Delete existing tags
        await client.query('DELETE FROM site_tags WHERE site_id = $1', [id]);

        // Get valid tag IDs
        const tagResult = await client.query(
          'SELECT id, slug FROM tags WHERE slug = ANY($1)',
          [updates.tags]
        );

        // Insert new tags
        for (const tag of tagResult.rows) {
          await client.query(
            'INSERT INTO site_tags (site_id, tag_id, added_by) VALUES ($1, $2, $3)',
            [id, tag.id, user.id]
          );
        }

        // Return updated site
        const result = await client.query(
          `SELECT s.*, u.username as submitted_by_username
           FROM sites s
           LEFT JOIN users u ON s.submitted_by = u.id
           WHERE s.id = $1`,
          [id]
        );
        return result.rows[0];
      });
    } else if (setClauses.length > 0) {
      // Just update fields
      params.push(id);
      await query(
        `UPDATE sites SET ${setClauses.join(', ')}, updated_at = NOW() WHERE id = $${paramIndex}`,
        params
      );
      updatedSite = await queryOne(
        `SELECT s.*, u.username as submitted_by_username
         FROM sites s
         LEFT JOIN users u ON s.submitted_by = u.id
         WHERE s.id = $1`,
        [id]
      );
    } else {
      return badRequest('No valid fields to update');
    }

    // Get updated tags
    const tags = await query<{ id: string; name: string; slug: string; category: string }>(
      `SELECT t.id, t.name, t.slug, t.category
       FROM site_tags st
       JOIN tags t ON st.tag_id = t.id
       WHERE st.site_id = $1`,
      [id]
    );

    const data = {
      id: updatedSite.id,
      url: updatedSite.url,
      title: updatedSite.title,
      description: updatedSite.description,
      screenshots: {
        full: updatedSite.screenshot_full_key,
        thumbnail: updatedSite.screenshot_thumb_key,
      },
      tags,
      status: updatedSite.status,
      rating: updatedSite.rating,
      stats: {
        views: updatedSite.view_count,
        favorites: updatedSite.favorite_count,
      },
      createdAt: updatedSite.created_at,
      updatedAt: updatedSite.updated_at,
    };

    return success(data);
  } catch (error) {
    console.error('Error updating site:', error);
    return serverError();
  }
}
