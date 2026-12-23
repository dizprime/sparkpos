import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../lib/api-auth';
import Customer from '../../../../models/Customer';

export const dynamic = 'force-dynamic';

// GET /api/customers?search=&active=&limit=&page=
export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const active = searchParams.get('active');
    const limit = parseInt(searchParams.get('limit') || '0', 10) || 0;
    const page = parseInt(searchParams.get('page') || '1', 10) || 1;

    const query = { user: user._id };
    if (active !== null && active !== '') {
      query.active = active === 'true';
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { name: regex },
        { contactName: regex },
        { email: regex },
        { mobile: regex },
        { category: regex },
      ];
    }

    let customersQuery = Customer.find(query).sort({ createdAt: -1 });

    if (limit > 0) {
      customersQuery = customersQuery.skip((page - 1) * limit).limit(limit);
    }

    const customers = await customersQuery.lean();

    const total = limit > 0 ? await Customer.countDocuments(query) : customers.length;

    return NextResponse.json({
      customers,
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
    });
  } catch (error) {
    console.error('List customers error:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

// POST /api/customers
export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const body = await parseBody(request);

    const { name, category, contactName, mobile, telephone, email, balance, creditLimit, active, notes } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Customer name is required' }, { status: 400 });
    }

    const customer = await Customer.create({
      user: user._id,
      name: name.trim(),
      category: category || 'General',
      contactName: contactName || '',
      mobile: mobile || '',
      telephone: telephone || '',
      email: email || '',
      balance: Number(balance) || 0,
      creditLimit: Number(creditLimit) || 0,
      active: active !== undefined ? Boolean(active) : true,
      notes: notes || '',
    });

    return NextResponse.json({ message: 'Customer created successfully', customer }, { status: 201 });
  } catch (error) {
    console.error('Create customer error:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
