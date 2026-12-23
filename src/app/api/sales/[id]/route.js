import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Sale from '../../../../../models/Sale';
import Item from '../../../../../models/Item';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/sales/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const sale = await Sale.findOne({ _id: id, user: user._id }).lean();

    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    return NextResponse.json({ sale });
  } catch (error) {
    console.error('Get sale error:', error);
    return NextResponse.json({ error: 'Failed to fetch sale' }, { status: 500 });
  }
}

// PUT /api/sales/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const sale = await Sale.findOne({ _id: id, user: user._id });
    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    const allowed = ['customerId', 'customerName', 'documentNumber', 'reference', 'date', 'inclusive', 'discountPercentage', 'exclusive', 'tax', 'discount', 'total', 'amountDue', 'paymentMethod', 'message', 'printed', 'status'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        sale[field] = body[field];
      }
    }

    if (Array.isArray(body.lines)) {
      sale.lines = body.lines.map((line) => ({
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

    await sale.save();

    return NextResponse.json({ message: 'Sale updated successfully', sale });
  } catch (error) {
    console.error('Update sale error:', error);
    return NextResponse.json({ error: 'Failed to update sale' }, { status: 500 });
  }
}

// DELETE /api/sales/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const sale = await Sale.findOneAndDelete({ _id: id, user: user._id });

    if (!sale) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }

    // Restore item stock when a sale is deleted (non-fatal)
    await adjustItemStock(sale.lines || [], 1);

    return NextResponse.json({ message: 'Sale deleted successfully' });
  } catch (error) {
    console.error('Delete sale error:', error);
    return NextResponse.json({ error: 'Failed to delete sale' }, { status: 500 });
  }
}

async function adjustItemStock(lines, delta) {
  try {
    const updates = lines
      .filter((line) => line.itemId)
      .map((line) => ({
        updateOne: {
          filter: { _id: line.itemId },
          update: { $inc: { quantityOnHand: delta * (line.quantity || 1) } },
        },
      }));

    if (updates.length > 0) {
      await Item.bulkWrite(updates);
    }
  } catch (error) {
    console.error('Stock adjustment failed (non-fatal):', error.message);
  }
}
