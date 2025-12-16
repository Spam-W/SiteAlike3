import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { queryOne } from '../../services/database';
import { requireAdmin } from '../../middleware/auth';
import { success, badRequest, notFound, serverError, unauthorized, forbidden } from '../../utils/response';

const updateUserSchema = z.object({
  role: z.enum(['user', 'moderator', 'admin']).optional(),
  username: z.string().min(3).max(50).optional(),
});

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    let admin;
    try {
      admin = await requireAdmin(event);
    } catch (e) {
      const err = e as Error;
      if (err.message === 'UNAUTHORIZED') return unauthorized();
      if (err.message === 'FORBIDDEN') return forbidden();
      throw e;
    }

    const id = event.pathParameters?.id;
    if (!id) {
      return notFound('User ID is required');
    }

    // Only full admins can change roles
    if (admin.role !== 'admin') {
      return forbidden('Only admins can modify users');
    }

    const body = JSON.parse(event.body || '{}');
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return badRequest('Validation failed',
        Object.fromEntries(
          validation.error.errors.map(e => [e.path.join('.'), e.message])
        )
      );
    }

    const updates = validation.data;

    // Build update query
    const setClauses: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (updates.role) {
      setClauses.push(`role = $${paramIndex++}`);
      params.push(updates.role);
    }
    if (updates.username) {
      setClauses.push(`username = $${paramIndex++}`);
      params.push(updates.username);
    }

    if (setClauses.length === 0) {
      return badRequest('No valid fields to update');
    }

    params.push(id);
    const user = await queryOne<{
      id: string;
      username: string;
      email: string;
      role: string;
      created_at: string;
    }>(
      `UPDATE users 
       SET ${setClauses.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, username, email, role, created_at`,
      params
    );

    if (!user) {
      return notFound('User not found');
    }

    return success({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: user.created_at,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return serverError();
  }
}
