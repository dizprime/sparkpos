import { NextResponse } from 'next/server';
import { requireAuth, parseBody } from '../../../../lib/api-auth';
import Item from '../../../../models/Item';

export const dynamic = 'force-dynamic';

// GET /api/items?search=&active=&limit=&page=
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
        { code: regex },
        { name: regex },
        { description: regex },
        { category: regex },
      ];
    }

    let itemsQuery = Item.find(query).sort({ createdAt: -1 });

    if (limit > 0) {
      itemsQuery = itemsQuery.skip((page - 1) * limit).limit(limit);
    }

    const items = await itemsQuery.lean();

    const total = limit > 0 ? await Item.countDocuments(query) : items.length;

    return NextResponse.json({
      items,
      total,
      page: limit > 0 ? page : 1,
      limit: limit > 0 ? limit : total,
    });
  } catch (error) {
    console.error('List items error:', error);
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 });
  }
}

// POST /api/items
export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const body = await parseBody(request);

    const { code, name, description, category, unit, price, priceInclusive, cost, quantityOnHand, minStock, active, notes } = body;

    if (!code || !code.trim()) {
      return NextResponse.json({ error: 'Item code is required' }, { status: 400 });
    }

    const item = await Item.create({
      user: user._id,
      code: code.trim(),
      name: name || '',
      description: description || '',
      category: category || 'Uncategorized',
      unit: unit || '',
      price: Number(price) || 0,
      priceInclusive: Number(priceInclusive) || Number(price) || 0,
      cost: Number(cost) || 0,
      quantityOnHand: Number(quantityOnHand) || 0,
      minStock: Number(minStock) || 5,
      active: active !== undefined ? Boolean(active) : true,
      notes: notes || '',
    });

    return NextResponse.json({ message: 'Item created successfully', item }, { status: 201 });
  } catch (error) {
    console.error('Create item error:', error);
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 });
  }
}
