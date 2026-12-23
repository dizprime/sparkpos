import dbConnect from './mongodb';
import User from '../models/User';
import { verifyToken } from './auth';
import { NextResponse } from 'next/server';

/**
 * Authenticates an API request using a Bearer token and returns the
 * authenticated user document. Returns a NextResponse error when the
 * request is not authenticated.
 *
 * Usage:
 *   const auth = await requireAuth(request);
 *   if (auth.error) return auth.error;
 *   const { user } = auth;
 */
export async function requireAuth(request) {
  try {
    await dbConnect();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded || !decoded.userId) {
      return { error: NextResponse.json({ error: 'Invalid token' }, { status: 401 }) };
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return { error: NextResponse.json({ error: 'User not found' }, { status: 404 }) };
    }

    return { user };
  } catch (error) {
    console.error('Authentication error:', error);
    return { error: NextResponse.json({ error: 'Internal server error' }, { status: 500 }) };
  }
}

/**
 * Convenience wrapper: parses the JSON body of a request.
 */
export async function parseBody(request) {
  try {
    return await request.json();
  } catch (error) {
    return {};
  }
}
