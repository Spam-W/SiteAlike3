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

    // Get various statistics
    const [
      totalUsers,
      totalSites,
      totalTags,
      pendingSites,
      recentSites,
      topTags,
    ] = await Promise.all([
      query<{ count: string }>('SELECT COUNT(*) as count FROM users'),
      query<{ count: string }>('SELECT COUNT(*) as count FROM sites'),
      query<{ count: string }>('SELECT COUNT(*) as count FROM tags'),
      query<{ count: string }>("SELECT COUNT(*) as count FROM sites WHERE status = 'pending'"),
      query<{ count: string }>(
        "SELECT COUNT(*) as count FROM sites WHERE created_at > NOW() - INTERVAL '7 days'"
      ),
      query<{ name: string; category: string; usage_count: number }>(
        'SELECT name, category, usage_count FROM tags ORDER BY usage_count DESC LIMIT 10'
      ),
    ]);

    // Sites by status
    const sitesByStatus = await query<{ status: string; count: string }>(
      'SELECT status, COUNT(*) as count FROM sites GROUP BY status'
    );

    // Sites by rating
    const sitesByRating = await query<{ rating: string; count: string }>(
      'SELECT rating, COUNT(*) as count FROM sites GROUP BY rating'
    );

    // New users this week
    const newUsers = await query<{ count: string }>(
      "SELECT COUNT(*) as count FROM users WHERE created_at > NOW() - INTERVAL '7 days'"
    );

    const data = {
      overview: {
        totalUsers: parseInt(totalUsers[0].count),
        totalSites: parseInt(totalSites[0].count),
        totalTags: parseInt(totalTags[0].count),
        pendingSites: parseInt(pendingSites[0].count),
        newSitesThisWeek: parseInt(recentSites[0].count),
        newUsersThisWeek: parseInt(newUsers[0].count),
      },
      sitesByStatus: Object.fromEntries(
        sitesByStatus.map(s => [s.status, parseInt(s.count)])
      ),
      sitesByRating: Object.fromEntries(
        sitesByRating.map(s => [s.rating, parseInt(s.count)])
      ),
      topTags: topTags.map(t => ({
        name: t.name,
        category: t.category,
        usageCount: t.usage_count,
      })),
    };

    return success(data);
  } catch (error) {
    console.error('Error fetching stats:', error);
    return serverError();
  }
}
