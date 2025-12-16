import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { requireAdmin } from '../../middleware/auth';
import { success, serverError, unauthorized, forbidden } from '../../utils/response';

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    try {
      await requireAdmin(event);
    } catch (e) {
      const err = e as Error;
      if (err.message === 'UNAUTHORIZED') return unauthorized();
      if (err.message === 'FORBIDDEN') return forbidden();
      throw e;
    }

    const page = parseInt(event.queryStringParameters?.page || '1');
    const limit = Math.min(parseInt(event.queryStringParameters?.limit || '20'), 100);
    const offset = (page - 1) * limit;
    const search = event.queryStringParameters?.search || '';
    const role = event.queryStringParameters?.role;

    // Build WHERE clause
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(username ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      conditions.push(`role = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) as count FROM users ${whereClause}`,
      params
    );
    const total = parseInt(countResult[0].count);

    // Get users
    const users = await query<{
      id: string;
      username: string;
      email: string;
      role: string;
      created_at: string;
      sites_count: string;
    }>(
      `SELECT 
        u.id, u.username, u.email, u.role, u.created_at,
        (SELECT COUNT(*) FROM sites WHERE submitted_by = u.id) as sites_count
       FROM users u
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    const data = users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      sitesCount: parseInt(u.sites_count),
      createdAt: u.created_at,
    }));

    return success(data, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return serverError();
  }
}
