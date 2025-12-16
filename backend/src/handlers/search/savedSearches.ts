import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { z } from 'zod';
import { query, queryOne } from '../../services/database';
import { requireAuth } from '../../middleware/auth';
import { success, created, noContent, badRequest, notFound, serverError, unauthorized, forbidden } from '../../utils/response';

const createSavedSearchSchema = z.object({
  name: z.string().min(1).max(100),
  query: z.string().min(1).max(500),
  notifyOnNew: z.boolean().optional().default(false),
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

    switch (event.httpMethod) {
      case 'GET':
        return handleGet(user.id);
      case 'POST':
        return handleCreate(user.id, event.body);
      case 'DELETE':
        return handleDelete(user.id, event.pathParameters?.id);
      default:
        return badRequest('Method not allowed');
    }
  } catch (error) {
    console.error('Error with saved searches:', error);
    return serverError();
  }
}

async function handleGet(userId: string): Promise<APIGatewayProxyResult> {
  const searches = await query<{
    id: string;
    name: string;
    query: string;
    notify_on_new: boolean;
    created_at: string;
    last_used_at: string | null;
  }>(
    `SELECT id, name, query, notify_on_new, created_at, last_used_at
     FROM saved_searches
     WHERE user_id = $1
     ORDER BY last_used_at DESC NULLS LAST, created_at DESC`,
    [userId]
  );

  const data = searches.map(s => ({
    id: s.id,
    name: s.name,
    query: s.query,
    notifyOnNew: s.notify_on_new,
    createdAt: s.created_at,
    lastUsedAt: s.last_used_at,
  }));

  return success(data);
}

async function handleCreate(userId: string, body: string | null): Promise<APIGatewayProxyResult> {
  const parsed = JSON.parse(body || '{}');
  const validation = createSavedSearchSchema.safeParse(parsed);

  if (!validation.success) {
    return badRequest('Validation failed',
      Object.fromEntries(
        validation.error.errors.map(e => [e.path.join('.'), e.message])
      )
    );
  }

  const { name, query: searchQuery, notifyOnNew } = validation.data;

  // Check limit (max 20 saved searches per user)
  const countResult = await query<{ count: string }>(
    'SELECT COUNT(*) as count FROM saved_searches WHERE user_id = $1',
    [userId]
  );
  
  if (parseInt(countResult[0].count) >= 20) {
    return badRequest('Maximum of 20 saved searches reached');
  }

  const savedSearch = await queryOne<{
    id: string;
    name: string;
    query: string;
    notify_on_new: boolean;
    created_at: string;
  }>(
    `INSERT INTO saved_searches (user_id, name, query, notify_on_new)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, query, notify_on_new, created_at`,
    [userId, name, searchQuery, notifyOnNew]
  );

  return created({
    id: savedSearch!.id,
    name: savedSearch!.name,
    query: savedSearch!.query,
    notifyOnNew: savedSearch!.notify_on_new,
    createdAt: savedSearch!.created_at,
    lastUsedAt: null,
  });
}

async function handleDelete(userId: string, id: string | undefined): Promise<APIGatewayProxyResult> {
  if (!id) {
    return notFound('Search ID is required');
  }

  const result = await query(
    'DELETE FROM saved_searches WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  return noContent();
}
