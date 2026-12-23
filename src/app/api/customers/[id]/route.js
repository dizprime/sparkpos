import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Customer from '../../../../../models/Customer';

export const dynamic = 'force-dynamic';

// GET /api/customers/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const customer = await Customer.findOne({ _id: id, user: user._id }).lean();

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ customer });
  } catch (error) {
    console.error('Get customer error:', error);
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

// PUT /api/customers/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const customer = await Customer.findOne({ _id: id, user: user._id });
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const allowed = ['name', 'category', 'contactName', 'mobile', 'telephone', 'email', 'balance', 'creditLimit', 'active', 'notes'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        customer[field] = body[field];
      }
    }

    await customer.save();

    return NextResponse.json({ message: 'Customer updated successfully', customer });
  } catch (error) {
    console.error('Update customer error:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

// DELETE /api/customers/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const customer = await Customer.findOneAndDelete({ _id: id, user: user._id });

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Delete customer error:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}
