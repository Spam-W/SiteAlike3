import { APIGatewayProxyResult } from 'aws-lambda';
import { ApiResponse, ApiError, ERROR_CODES } from '@sitealike/shared';

// Success response helper
export function success<T>(data: T, meta?: ApiResponse<T>['meta']): APIGatewayProxyResult {
  const body: ApiResponse<T> = {
    success: true,
    data,
    ...(meta && { meta }),
  };

  return {
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify(body),
  };
}

// Created response (201)
export function created<T>(data: T): APIGatewayProxyResult {
  return {
    statusCode: 201,
    headers: corsHeaders(),
    body: JSON.stringify({ success: true, data }),
  };
}

// No content response (204)
export function noContent(): APIGatewayProxyResult {
  return {
    statusCode: 204,
    headers: corsHeaders(),
    body: '',
  };
}

// Error response helper
export function error(
  statusCode: number,
  code: string,
  message: string,
  details?: Record<string, string>
): APIGatewayProxyResult {
  const body: { success: false; error: ApiError } = {
    success: false,
    error: { code, message, ...(details && { details }) },
  };

  return {
    statusCode,
    headers: corsHeaders(),
    body: JSON.stringify(body),
  };
}

// Common error responses
export function badRequest(message: string, details?: Record<string, string>): APIGatewayProxyResult {
  return error(400, ERROR_CODES.VALIDATION_ERROR, message, details);
}

export function unauthorized(message = 'Authentication required'): APIGatewayProxyResult {
  return error(401, ERROR_CODES.UNAUTHORIZED, message);
}

export function forbidden(message = 'Access denied'): APIGatewayProxyResult {
  return error(403, ERROR_CODES.FORBIDDEN, message);
}

export function notFound(message = 'Resource not found'): APIGatewayProxyResult {
  return error(404, ERROR_CODES.NOT_FOUND, message);
}

export function conflict(message: string): APIGatewayProxyResult {
  return error(409, ERROR_CODES.CONFLICT, message);
}

export function serverError(message = 'Internal server error'): APIGatewayProxyResult {
  return error(500, ERROR_CODES.INTERNAL_ERROR, message);
}

// CORS headers
function corsHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  };
}
