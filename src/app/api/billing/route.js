import dbConnect from '../../../../lib/mongodb';
import BillingInfo from '../../../../models/BillingInfo';
import { verifyToken } from '../../../../lib/auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// GET billing info for authenticated user
export async function GET(request) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const billingInfo = await BillingInfo.findOne({ user: decoded.userId });
    if (!billingInfo) {
      return NextResponse.json(
        { error: 'Billing information not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { billingInfo },
      { status: 200 }
    );

  } catch (error) {
    console.error('Get billing info error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST create or update billing info for authenticated user
export async function POST(request) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const {
      streetAddress,
      city,
      stateProvince,
      postalCode,
      country,
      contactName,
      contactEmail,
      contactPhone
    } = await request.json();

    // Validate required fields
    if (!streetAddress || !city || !stateProvince || !postalCode || !country || !contactName || !contactEmail || !contactPhone) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Use upsert to either create or update billing info
    const billingInfo = await BillingInfo.findOneAndUpdate(
      { user: decoded.userId },
      {
        user: decoded.userId,
        streetAddress,
        city,
        stateProvince,
        postalCode,
        country,
        contactName,
        contactEmail,
        contactPhone,
        updatedAt: new Date()
      },
      {
        new: true, // Return the updated document
        upsert: true, // Create if doesn't exist
        runValidators: true // Run schema validators
      }
    );

    return NextResponse.json(
      {
        message: 'Billing information saved successfully',
        billingInfo
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Save billing info error:', error);

    // Handle duplicate key error (though we use upsert, this shouldn't happen)
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Billing information already exists for this user' },
        { status: 409 }
      );
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return NextResponse.json(
        { error: messages.join(', ') },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}