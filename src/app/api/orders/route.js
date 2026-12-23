import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../lib/api-auth';
import Order from '../../../../models/Order';
import Supplier from '../../../../models/Supplier';
import Item from '../../../../models/Item';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/orders?search=&status=&limit=&page=
export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '0', 10) || 0;
    const page = parseInt(searchParams.get('page') || '1', 10) || 1;

    const query = { user: user._id };
    if (status) query.status = status;

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { supplierName: regex },
        { documentNumber: regex },
        { reference: regex },
        { supplierId: regex },
      ];
    }

    let ordersQuery = Order.find(query).sort({ date: -1, createdAt: -1 });

    if (limit > 0) {
      ordersQuery = ordersQuery.skip((page - 1) * limit).limit(limit);
    }

    const orders = await ordersQuery.lean();

    const total = limit > 0 ? await Order.countDocuments(query) : orders.length;

    return NextResponse.json({
      orders,
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
    });
  } catch (error) {
    console.error('List orders error:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// POST /api/orders
export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const body = await parseBody(request);

    if (!body.lines || !Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one line item' }, { status: 400 });
    }

    // Resolve supplier name when not provided
    let supplierName = body.supplierName || '';
    if (!supplierName && body.supplierId) {
      try {
        const supplier = await Supplier.findOne({
          user: user._id,
          $or: [{ _id: body.supplierId }, { name: body.supplierId }],
        }).lean();
        supplierName = supplier?.name || body.supplierId;
      } catch (err) {
        supplierName = body.supplierId;
      }
    }

    const lines = body.lines.map((line) => ({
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

    const order = await Order.create({
      user: user._id,
      supplierId: body.supplierId || '',
      supplierName,
      documentNumber: body.documentNumber || '',
      reference: body.reference || '',
      date: body.date ? new Date(body.date) : new Date(),
      deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : null,
      inclusive: body.inclusive !== undefined ? Boolean(body.inclusive) : true,
      discountPercentage: Number(body.discountPercentage) || 0,
      exclusive: Number(body.exclusive) || 0,
      tax: Number(body.tax) || 0,
      discount: Number(body.discount) || 0,
      total: Number(body.total) || 0,
      amountDue: Number(body.amountDue) || Number(body.total) || 0,
      message: body.message || '',
      printed: Boolean(body.printed),
      status: body.status || 'Pending',
      lines,
    });

    // Increase item stock when an order is placed (non-fatal)
    await adjustItemStock(lines, 1);

    return NextResponse.json({ message: 'Order saved successfully', order }, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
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
