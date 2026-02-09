import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import { verifyToken } from '../../../../../lib/auth';
import axios from 'axios';

export async function POST(request) {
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

    // Fetch user from DB
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.sageUsername || !user.sagePassword) {
      return NextResponse.json({ error: 'Sage credentials not found' }, { status: 400 });
    }

    // Parse request body
    const body = await request.json();
    const { companyId, CustomerId, Lines } = body;

    if (!companyId || !Lines || Lines.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Send request to Sage API
    const sageRes = await axios.post(
      `https://resellers.accounting.sageone.co.za/api/2.0.0/CustomerReturn/Save`,
      body,
      {
        params: {
          apikey: process.env.SAGE_API_KEY,
          companyid: companyId,
        },
        auth: {
          username: user.sageUsername,
          password: user.sagePassword,
        },
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    return NextResponse.json({
      message: 'Customer return saved successfully',
      sageResponse: sageRes.data,
    });
  } catch (error) {
    console.error('Create customer return error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: error.response?.data || 'Failed to create customer return' },
      { status: 500 }
    );
  }
}
