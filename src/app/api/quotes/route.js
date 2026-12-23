import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../lib/api-auth';
import Quote from '../../../../models/Quote';
import Customer from '../../../../models/Customer';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

// GET /api/quotes?search=&status=&limit=&page=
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
        { customerName: regex },
        { documentNumber: regex },
        { reference: regex },
        { customerId: regex },
      ];
    }

    let quotesQuery = Quote.find(query).sort({ date: -1, createdAt: -1 });

    if (limit > 0) {
      quotesQuery = quotesQuery.skip((page - 1) * limit).limit(limit);
    }

    const quotes = await quotesQuery.lean();

    const total = limit > 0 ? await Quote.countDocuments(query) : quotes.length;

    return NextResponse.json({
      quotes,
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
    });
  } catch (error) {
    console.error('List quotes error:', error);
    return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
  }
}

// POST /api/quotes
export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const body = await parseBody(request);

    if (!body.lines || !Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json({ error: 'Quote must contain at least one line item' }, { status: 400 });
    }

    // Resolve customer name when not provided
    let customerName = body.customerName || '';
    if (!customerName && body.customerId) {
      try {
        const customer = await Customer.findOne({
          user: user._id,
          $or: [{ _id: body.customerId }, { name: body.customerId }],
        }).lean();
        customerName = customer?.name || body.customerId;
      } catch (err) {
        customerName = body.customerId;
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

    const quote = await Quote.create({
      user: user._id,
      customerId: body.customerId || '',
      customerName,
      documentNumber: body.documentNumber || '',
      reference: body.reference || '',
      date: body.date ? new Date(body.date) : new Date(),
      expiryDate: body.expiryDate ? new Date(body.expiryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      inclusive: body.inclusive !== undefined ? Boolean(body.inclusive) : true,
      discountPercentage: Number(body.discountPercentage) || 0,
      exclusive: Number(body.exclusive) || 0,
      tax: Number(body.tax) || 0,
      discount: Number(body.discount) || 0,
      total: Number(body.total) || 0,
      amountDue: Number(body.amountDue) || Number(body.total) || 0,
      message: body.message || '',
      printed: Boolean(body.printed),
      status: body.status || 'Draft',
      lines,
    });

    return NextResponse.json({ message: 'Quotation saved successfully', quote }, { status: 201 });
  } catch (error) {
    console.error('Create quote error:', error);
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}
