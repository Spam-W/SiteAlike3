import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query } from '../../services/database';
import { requireAuth } from '../../middleware/auth';
import { success, serverError, unauthorized, forbidden } from '../../utils/response';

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

    const tags = await query<{ slug: string }>(
      `SELECT t.slug
       FROM user_blacklists ub
       JOIN tags t ON ub.tag_id = t.id
       WHERE ub.user_id = $1
       ORDER BY t.name`,
      [user.id]
    );

    return success(tags.map(t => t.slug));
  } catch (error) {
    console.error('Error fetching blacklist:', error);
    return serverError();
  }
}
