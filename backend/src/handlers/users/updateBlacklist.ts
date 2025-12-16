import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { query, withTransaction } from '../../services/database';
import { requireAuth } from '../../middleware/auth';
import { success, badRequest, serverError, unauthorized, forbidden } from '../../utils/response';

const updateBlacklistSchema = z.object({
  tags: z.array(z.string()).max(100),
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

    const body = JSON.parse(event.body || '{}');
    const validation = updateBlacklistSchema.safeParse(body);

    if (!validation.success) {
      return badRequest('Validation failed',
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const { tags: tagSlugs } = validation.data;

    await withTransaction(async (client) => {
      // Delete all existing blacklist entries
      await client.query(
        'DELETE FROM user_blacklists WHERE user_id = $1',
        [user.id]
      );

      if (tagSlugs.length === 0) return;

      // Get tag IDs
      const tagResult = await client.query(
        'SELECT id, slug FROM tags WHERE slug = ANY($1)',
        [tagSlugs]
      );

      // Insert new blacklist entries
      for (const tag of tagResult.rows) {
        await client.query(
          'INSERT INTO user_blacklists (user_id, tag_id) VALUES ($1, $2)',
          [user.id, tag.id]
        );
      }
    });

    // Return the updated blacklist
    const updatedTags = await query<{ slug: string }>(
      `SELECT t.slug
       FROM user_blacklists ub
       JOIN tags t ON ub.tag_id = t.id
       WHERE ub.user_id = $1
       ORDER BY t.name`,
      [user.id]
    );

    return success(updatedTags.map(t => t.slug));
  } catch (error) {
    console.error('Error updating blacklist:', error);
    return serverError();
  }
}
