import { APIGatewayProxyEvent } from 'aws-lambda';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { query, queryOne } from '../services/database';

interface DecodedToken {
  sub: string;
  email?: string;
  'cognito:username'?: string;
}

interface AuthUser {
  id: string;
  cognitoId: string;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
}

// JWT verifier (cached for Lambda warm starts)
let verifier: CognitoJwtVerifier<{ userPoolId: string; tokenUse: 'id'; clientId: string }> | null = null;

function getVerifier() {
  if (!verifier) {
    verifier = CognitoJwtVerifier.create({
      userPoolId: process.env.COGNITO_USER_POOL_ID!,
      tokenUse: 'id',
      clientId: process.env.COGNITO_CLIENT_ID!,
    });
  }
  return verifier;
}

/**
 * Extract and verify the JWT token from the request
 */
export async function authenticateRequest(event: APIGatewayProxyEvent): Promise<AuthUser | null> {
  const authHeader = event.headers.Authorization || event.headers.authorization;
  
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7);

  try {
    // In local development, use a mock auth
    if (process.env.NODE_ENV === 'local') {
      return getMockUser(token);
    }

    const payload = await getVerifier().verify(token) as DecodedToken;
    
    // Get user from database
    const user = await queryOne<AuthUser>(
      `SELECT id, cognito_id as "cognitoId", username, email, role
       FROM users WHERE cognito_id = $1`,
      [payload.sub]
    );

    if (!user) {
      // Create user if doesn't exist (first login)
      const newUser = await queryOne<AuthUser>(
        `INSERT INTO users (cognito_id, username, email, role)
         VALUES ($1, $2, $3, 'user')
         RETURNING id, cognito_id as "cognitoId", username, email, role`,
        [payload.sub, payload['cognito:username'] || payload.email, payload.email]
      );
      return newUser;
    }

    return user;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(event: APIGatewayProxyEvent): Promise<AuthUser> {
  const user = await authenticateRequest(event);
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

/**
 * Require admin or moderator role
 */
export async function requireAdmin(event: APIGatewayProxyEvent): Promise<AuthUser> {
  const user = await requireAuth(event);
  if (user.role !== 'admin' && user.role !== 'moderator') {
    throw new Error('FORBIDDEN');
  }
  return user;
}

/**
 * Mock user for local development
 */
function getMockUser(token: string): AuthUser {
  // Simple mock: if token is 'admin', return admin user
  if (token === 'admin') {
    return {
      id: '00000000-0000-0000-0000-000000000001',
      cognitoId: 'local-admin',
      username: 'admin',
      email: 'admin@local.dev',
      role: 'admin',
    };
  }
  
  return {
    id: '00000000-0000-0000-0000-000000000002',
    cognitoId: 'local-user',
    username: 'testuser',
    email: 'user@local.dev',
    role: 'user',
  };
}
