import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import ReturnRecord from '../../../../../models/Return';
import Item from '../../../../../models/Item';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/returns/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const returnRecord = await ReturnRecord.findOne({ _id: id, user: user._id }).lean();

    if (!returnRecord) {
      return NextResponse.json({ error: 'Return not found' }, { status: 404 });
    }

    return NextResponse.json({ return: returnRecord });
  } catch (error) {
    console.error('Get return error:', error);
    return NextResponse.json({ error: 'Failed to fetch return' }, { status: 500 });
  }
}

// PUT /api/returns/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const returnRecord = await ReturnRecord.findOne({ _id: id, user: user._id });
    if (!returnRecord) {
      return NextResponse.json({ error: 'Return not found' }, { status: 404 });
    }

    const allowed = ['customerId', 'customerName', 'documentNumber', 'reference', 'date', 'inclusive', 'discountPercentage', 'exclusive', 'tax', 'discount', 'total', 'amountDue', 'paymentMethod', 'message', 'printed', 'status'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        returnRecord[field] = body[field];
      }
    }

    if (Array.isArray(body.lines)) {
      returnRecord.lines = body.lines.map((line) => ({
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

    await returnRecord.save();

    return NextResponse.json({ message: 'Return updated successfully', return: returnRecord });
  } catch (error) {
    console.error('Update return error:', error);
    return NextResponse.json({ error: 'Failed to update return' }, { status: 500 });
  }
}

// DELETE /api/returns/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const returnRecord = await ReturnRecord.findOneAndDelete({ _id: id, user: user._id });

    if (!returnRecord) {
      return NextResponse.json({ error: 'Return not found' }, { status: 404 });
    }

    // Decrease item stock when a return is deleted (non-fatal)
    await adjustItemStock(returnRecord.lines || [], -1);

    return NextResponse.json({ message: 'Return deleted successfully' });
  } catch (error) {
    console.error('Delete return error:', error);
    return NextResponse.json({ error: 'Failed to delete return' }, { status: 500 });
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
