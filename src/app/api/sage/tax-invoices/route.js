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

    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    if (!companyId) {
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
    }

    const res = await axios.get(
      'https://resellers.accounting.sageone.co.za/api/2.0.0/TaxInvoice/Get?includeDetail={includeDetail}&includeCustomerDetails={includeCustomerDetails}',
      {
        params: {
          apikey: process.env.SAGE_API_KEY,
          companyid: companyId,
        },
        auth: {
          username: user.sageUsername,
          password: user.sagePassword,
        },
      }
    );

    return NextResponse.json(res.data);
  } catch (error) {
    console.error('Sage fetch tax invoices error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: 'Failed to fetch Sage tax invoices' },
      { status: 500 }
    );
  }
}
