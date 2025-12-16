import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query, queryOne } from '../../services/database';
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

    // Get full user profile with stats
    const profile = await queryOne<{
      id: string;
      username: string;
      email: string;
      avatar_url: string | null;
      role: string;
      created_at: string;
    }>(
      `SELECT id, username, email, avatar_url, role, created_at
       FROM users WHERE id = $1`,
      [user.id]
    );

    // Get stats
    const [sitesCount, favoritesCount, savedSearchesCount] = await Promise.all([
      query<{ count: string }>(
        'SELECT COUNT(*) as count FROM sites WHERE submitted_by = $1',
        [user.id]
      ),
      query<{ count: string }>(
        'SELECT COUNT(*) as count FROM user_favorites WHERE user_id = $1',
        [user.id]
      ),
      query<{ count: string }>(
        'SELECT COUNT(*) as count FROM saved_searches WHERE user_id = $1',
        [user.id]
      ),
    ]);

    const data = {
      id: profile!.id,
      username: profile!.username,
      email: profile!.email,
      avatarUrl: profile!.avatar_url,
      role: profile!.role,
      stats: {
        sitesSubmitted: parseInt(sitesCount[0].count),
        favorites: parseInt(favoritesCount[0].count),
        savedSearches: parseInt(savedSearchesCount[0].count),
      },
      createdAt: profile!.created_at,
    };

    return success(data);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return serverError();
  }
}
