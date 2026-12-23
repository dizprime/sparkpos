import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Supplier from '../../../../../models/Supplier';

export const dynamic = 'force-dynamic';

// GET /api/suppliers/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const supplier = await Supplier.findOne({ _id: id, user: user._id }).lean();

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

    return NextResponse.json({ supplier });
  } catch (error) {
    console.error('Get supplier error:', error);
    return NextResponse.json({ error: 'Failed to fetch supplier' }, { status: 500 });
  }
}

// PUT /api/suppliers/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const supplier = await Supplier.findOne({ _id: id, user: user._id });
    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

    const allowed = ['name', 'category', 'contactName', 'mobile', 'telephone', 'email', 'balance', 'creditLimit', 'active', 'notes'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        supplier[field] = body[field];
      }
    }

    await supplier.save();

    return NextResponse.json({ message: 'Supplier updated successfully', supplier });
  } catch (error) {
    console.error('Update supplier error:', error);
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 });
  }
}

// DELETE /api/suppliers/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const supplier = await Supplier.findOneAndDelete({ _id: id, user: user._id });

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    return NextResponse.json({ error: 'Failed to delete supplier' }, { status: 500 });
  }
}
