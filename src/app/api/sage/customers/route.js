import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import { verifyToken } from '../../../../../lib/auth';
import axios from 'axios';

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

    // Fetch user from DB
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.sageUsername || !user.sagePassword) {
      return NextResponse.json({ error: 'Sage credentials not found' }, { status: 400 });
    }

    const res = await axios.get(
      'https://resellers.accounting.sageone.co.za/api/2.0.0/Customer/Get',
      {
        params: {
          apikey: process.env.SAGE_API_KEY,
        },
        auth: {
          username: user.sageUsername,
          password: user.sagePassword,
        },
      }
    );

    return NextResponse.json(res.data);
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.response?.data || error.message || 'Failed to fetch Sage customers';
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error.response?.status === 403 ? 'Invalid Sage credentials or API key' : 'Please check your Sage login details'
      },
      { status: error.response?.status || 500 }
    );
  }
}
