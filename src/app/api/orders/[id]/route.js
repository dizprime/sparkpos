import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../../lib/api-auth';
import Order from '../../../../../models/Order';
import Item from '../../../../../models/Item';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/orders/:id
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const order = await Order.findOne({ _id: id, user: user._id }).lean();

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

// PUT /api/orders/:id
export async function PUT(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const body = await parseBody(request);

    const order = await Order.findOne({ _id: id, user: user._id });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const allowed = ['supplierId', 'supplierName', 'documentNumber', 'reference', 'date', 'deliveryDate', 'inclusive', 'discountPercentage', 'exclusive', 'tax', 'discount', 'total', 'amountDue', 'message', 'printed', 'status'];
    for (const field of allowed) {
      if (body[field] !== undefined) {
        order[field] = body[field];
      }
    }

    if (Array.isArray(body.lines)) {
      order.lines = body.lines.map((line) => ({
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

    await order.save();

    return NextResponse.json({ message: 'Order updated successfully', order });
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

// DELETE /api/orders/:id
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { id } = await params;
    const order = await Order.findOneAndDelete({ _id: id, user: user._id });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Decrease item stock when an order is deleted (non-fatal)
    await adjustItemStock(order.lines || [], -1);

    return NextResponse.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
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
