import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { queryOne } from '../../services/database';
import { requireAuth } from '../../middleware/auth';
import { success, badRequest, conflict, serverError, unauthorized, forbidden } from '../../utils/response';

const updateProfileSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  avatarUrl: z.string().url().optional(),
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
    const validation = updateProfileSchema.safeParse(body);

    if (!validation.success) {
      return badRequest('Validation failed',
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const updates = validation.data;

    // Check username availability if changing
    if (updates.username && updates.username !== user.username) {
      const existing = await queryOne<{ id: string }>(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [updates.username, user.id]
      );
      if (existing) {
        return conflict('Username is already taken');
      }
    }

    // Build update query
    const setClauses: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (updates.username) {
      setClauses.push(`username = $${paramIndex++}`);
      params.push(updates.username);
    }
    if (updates.avatarUrl !== undefined) {
      setClauses.push(`avatar_url = $${paramIndex++}`);
      params.push(updates.avatarUrl);
    }

    if (setClauses.length === 0) {
      return badRequest('No valid fields to update');
    }

    params.push(user.id);
    const profile = await queryOne<{
      id: string;
      username: string;
      email: string;
      avatar_url: string | null;
      role: string;
      created_at: string;
    }>(
      `UPDATE users 
       SET ${setClauses.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, username, email, avatar_url, role, created_at`,
      params
    );

    return success({
      id: profile!.id,
      username: profile!.username,
      email: profile!.email,
      avatarUrl: profile!.avatar_url,
      role: profile!.role,
      createdAt: profile!.created_at,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return serverError();
  }
}
