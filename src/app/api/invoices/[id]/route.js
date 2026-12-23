import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Invoice from '../../../../../models/Invoice';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/invoices/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const invoice = await Invoice.findOne({ _id: id, user: user._id }).lean();

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error('Get invoice error:', error);
    return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
  }
}

// PUT /api/invoices/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const invoice = await Invoice.findOne({ _id: id, user: user._id });
    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const allowed = ['customerId', 'customerName', 'documentNumber', 'reference', 'date', 'dueDate', 'inclusive', 'discountPercentage', 'exclusive', 'tax', 'discount', 'total', 'amountDue', 'paymentMethod', 'message', 'printed', 'status'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        invoice[field] = body[field];
      }
    }

    if (Array.isArray(body.lines)) {
      invoice.lines = body.lines.map((line) => ({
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

    await invoice.save();

    return NextResponse.json({ message: 'Invoice updated successfully', invoice });
  } catch (error) {
    console.error('Update invoice error:', error);
    return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 });
  }
}

// DELETE /api/invoices/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const invoice = await Invoice.findOneAndDelete({ _id: id, user: user._id });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete invoice error:', error);
    return NextResponse.json({ error: 'Failed to delete invoice' }, { status: 500 });
  }
}
