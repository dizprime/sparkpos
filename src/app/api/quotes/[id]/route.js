import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Quote from '../../../../../models/Quote';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/quotes/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const quote = await Quote.findOne({ _id: id, user: user._id }).lean();

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    return NextResponse.json({ quote });
  } catch (error) {
    console.error('Get quote error:', error);
    return NextResponse.json({ error: 'Failed to fetch quote' }, { status: 500 });
  }
}

// PUT /api/quotes/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const quote = await Quote.findOne({ _id: id, user: user._id });
    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    const allowed = ['customerId', 'customerName', 'documentNumber', 'reference', 'date', 'expiryDate', 'inclusive', 'discountPercentage', 'exclusive', 'tax', 'discount', 'total', 'amountDue', 'message', 'printed', 'status'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        quote[field] = body[field];
      }
    }

    if (Array.isArray(body.lines)) {
      quote.lines = body.lines.map((line) => ({
        itemId: mongoose.isValidObjectId(line.itemId) ? line.itemId : null,
        description: line.description || '',
        quantity: Number(line.quantity) || 1,
        unit: line.unit || '',
        unitPrice: Number(line.unitPrice) || 0,
        unitPriceInclusive: Number(line.unitPriceInclusive) || 0,
        taxPercentage: Number(line.taxPercentage) || 0,
        discountPercentage: Number(line.discountPercentage) || 0,
        exclusive: Number(line.exclusive) || 0,
        discount: Number(line.discount) || 0,
        tax: Number(line.tax) || 0,
        total: Number(line.total) || 0,
        comments: line.comments || '',
        unitCost: Number(line.unitCost) || 0,
      }));
    }

    await quote.save();

    return NextResponse.json({ message: 'Quote updated successfully', quote });
  } catch (error) {
    console.error('Update quote error:', error);
    return NextResponse.json({ error: 'Failed to update quote' }, { status: 500 });
  }
}

// DELETE /api/quotes/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const quote = await Quote.findOneAndDelete({ _id: id, user: user._id });

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Quote deleted successfully' });
  } catch (error) {
    console.error('Delete quote error:', error);
    return NextResponse.json({ error: 'Failed to delete quote' }, { status: 500 });
  }
}
