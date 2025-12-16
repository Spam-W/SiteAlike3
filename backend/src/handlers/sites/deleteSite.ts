import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { query, queryOne } from '../../services/database';
import { s3Service } from '../../services/s3Service';
import { requireAuth } from '../../middleware/auth';
import { noContent, notFound, forbidden, serverError, unauthorized } from '../../utils/response';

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

    // Get site
    const site = await queryOne<{
      id: string;
      submitted_by: string;
      screenshot_full_key: string | null;
      screenshot_thumb_key: string | null;
    }>(
      'SELECT id, submitted_by, screenshot_full_key, screenshot_thumb_key FROM sites WHERE id = $1',
      [id]
    );

    if (!site) {
      return notFound('Site not found');
    }

    // Check permissions
    const isOwner = site.submitted_by === user.id;
    const isAdmin = user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return forbidden('You can only delete your own submissions');
    }

    // Delete screenshots from S3
    if (site.screenshot_full_key) {
      try {
        await s3Service.delete(site.screenshot_full_key);
      } catch (e) {
        console.warn('Failed to delete full screenshot:', e);
      }
    }
    if (site.screenshot_thumb_key) {
      try {
        await s3Service.delete(site.screenshot_thumb_key);
      } catch (e) {
        console.warn('Failed to delete thumbnail:', e);
      }
    }

    // Delete site (cascades to site_tags, user_favorites)
    await query('DELETE FROM sites WHERE id = $1', [id]);

    return noContent();
  } catch (error) {
    console.error('Error deleting site:', error);
    return serverError();
  }
}
