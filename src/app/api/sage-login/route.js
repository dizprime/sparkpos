import dbConnect from '../../../../lib/mongodb';
import User from '../../../../models/User';
import { verifyToken } from '../../../../lib/auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// GET Sage login details for authenticated user
export async function GET(request) {
  try {
    await dbConnect();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const user = await User.findById(decoded.userId).select('sageUsername sagePassword');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      sageUsername: user.sageUsername || '',
      sagePassword: user.sagePassword || '',
    });
  } catch (error) {
    console.error('Error fetching Sage login details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT (update) Sage login details for authenticated user
export async function PUT(request) {
  try {
    await dbConnect();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { sageUsername, sagePassword } = await request.json();

    // Basic validation
    if (!sageUsername || !sagePassword) {
      return NextResponse.json({ error: 'Sage username and password are required' }, { status: 400 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      decoded.userId,
      {
        sageUsername: sageUsername.trim(),
        sagePassword: sagePassword.trim(),
        updatedAt: new Date(),
      },
      { new: true, runValidators: true }
    ).select('sageUsername sagePassword');

    if (!updatedUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'Sage login details updated successfully',
      sageUsername: updatedUser.sageUsername,
      sagePassword: updatedUser.sagePassword,
    });
  } catch (error) {
    console.error('Error updating Sage login details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}