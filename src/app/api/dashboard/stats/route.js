import { NextResponse } from 'next/server';
import { requireAuth } from '../../../../../lib/api-auth';
import Sale from '../../../../../models/Sale';
import Order from '../../../../../models/Order';
import Quote from '../../../../../models/Quote';
import ReturnRecord from '../../../../../models/Return';
import Customer from '../../../../../models/Customer';
import Item from '../../../../../models/Item';
import Transaction from '../../../../../models/Transaction';

export const dynamic = 'force-dynamic';

// GET /api/dashboard/stats
export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (auth.error) return auth.error;
    const { user } = auth;

    const userId = user._id;

    // Fetch all data in parallel
    const [sales, orders, quotes, returns, customers, items, subscription] = await Promise.all([
      Sale.find({ user: userId }).lean(),
      Order.find({ user: userId }).lean(),
      Quote.find({ user: userId }).lean(),
      ReturnRecord.find({ user: userId }).lean(),
      Customer.find({ user: userId }).lean(),
      Item.find({ user: userId }).lean(),
      Transaction.findOne({ user: userId }).sort({ createdAt: -1 }).lean(),
    ]);

    // Card totals
    const totalSalesAmount = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
    const totalOrdersAmount = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalReturnsAmount = returns.reduce((sum, ret) => sum + (ret.total || 0), 0);
    const totalQuotesAmount = quotes.reduce((sum, quote) => sum + (quote.total || 0), 0);

    // Recent transactions (last 10)
    const allTransactions = [
      ...sales.map((s) => ({ ...s, type: 'Sale', typeBadge: 'green' })),
      ...orders.map((o) => ({ ...o, type: 'Order', typeBadge: 'blue' })),
      ...quotes.map((q) => ({ ...q, type: 'Quote', typeBadge: 'blue' })),
      ...returns.map((r) => ({ ...r, type: 'Return', typeBadge: 'red' })),
    ];

    allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentTransactions = allTransactions.slice(0, 10).map((tx, index) => ({
      id: tx._id || index,
      type: tx.type,
      typeBadge: tx.typeBadge,
      customer: tx.customerName || tx.supplierName || 'N/A',
      documentNumber: tx.documentNumber || '',
      reference: tx.reference || '',
      date: tx.date ? new Date(tx.date).toLocaleDateString() : '',
      total: tx.total || 0,
      status: tx.status || 'Completed',
    }));

    // Monthly trends (last 12 months)
    const monthlyData = calculateMonthlyTrends(sales, orders, quotes, returns);

    // Weekly performance (last 7 days)
    const weeklyData = calculateWeeklyPerformance(sales, quotes);

    // Revenue sources breakdown
    const revenueSources = calculateRevenueSources(sales, returns);

    // Top selling items (by line quantity across sales)
    const topItems = calculateTopItems(sales, items);

    return NextResponse.json({
      success: true,
      data: {
        cards: {
          totalSales: {
            value: totalSalesAmount.toFixed(2),
            count: sales.length,
          },
          totalOrders: {
            value: totalOrdersAmount.toFixed(2),
            count: orders.length,
          },
          totalReturns: {
            value: totalReturnsAmount.toFixed(2),
            count: returns.length,
          },
          totalQuotes: {
            value: totalQuotesAmount.toFixed(2),
            count: quotes.length,
          },
        },
        charts: {
          monthly: monthlyData,
          weekly: weeklyData,
          revenueSources: revenueSources,
        },
        recentTransactions: recentTransactions,
        topItems: topItems,
        customerCount: customers.length,
        itemCount: items.length,
        subscription: subscription,
        user: {
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          subscriptionExpires: user.subscriptionExpireDate,
          isSubscribed: user.isSubscribed,
        },
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard statistics' }, { status: 500 });
  }
}

// Helper function to calculate monthly trends
function calculateMonthlyTrends(sales, orders, quotes, returns) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();

  const salesByMonth = new Array(12).fill(0);
  const ordersByMonth = new Array(12).fill(0);
  const quotesByMonth = new Array(12).fill(0);
  const returnsByMonth = new Array(12).fill(0);

  const bucket = (records, arr) => {
    records.forEach((record) => {
      const date = new Date(record.date);
      if (date.getFullYear() === currentYear) {
        arr[date.getMonth()] += record.total || 0;
      }
    });
  };

  bucket(sales, salesByMonth);
  bucket(orders, ordersByMonth);
  bucket(quotes, quotesByMonth);
  bucket(returns, returnsByMonth);

  return {
    labels: months,
    sales: salesByMonth,
    orders: ordersByMonth,
    quotes: quotesByMonth,
    returns: returnsByMonth,
  };
}

// Helper function to calculate weekly performance
function calculateWeeklyPerformance(sales, quotes) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const salesByDay = new Array(7).fill(0);
  const quotesByDay = new Array(7).fill(0);

  const today = new Date();
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const bucket = (records, arr) => {
    records.forEach((record) => {
      const date = new Date(record.date);
      if (date >= lastWeek && date <= today) {
        const dayIndex = (date.getDay() + 6) % 7; // Convert Sunday=0 to Monday=0
        arr[dayIndex] += record.total || 0;
      }
    });
  };

  bucket(sales, salesByDay);
  bucket(quotes, quotesByDay);

  return {
    labels: days,
    sales: salesByDay,
    quotes: quotesByDay,
  };
}

// Helper function to calculate revenue sources
function calculateRevenueSources(sales, returns) {
  const totalSales = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
  const totalReturns = returns.reduce((sum, ret) => sum + (ret.total || 0), 0);

  if (totalSales <= 0) {
    return {
      labels: ['Online Sales', 'In-Store', 'Wholesale', 'Returns'],
      data: [45, 30, 20, 5],
    };
  }

  // Simplified distribution used to illustrate the revenue mix
  const onlineSales = totalSales * 0.45;
  const inStore = totalSales * 0.30;
  const wholesale = totalSales * 0.20;

  return {
    labels: ['Online Sales', 'In-Store', 'Wholesale', 'Returns'],
    data: [
      Math.round((onlineSales / totalSales) * 100),
      Math.round((inStore / totalSales) * 100),
      Math.round((wholesale / totalSales) * 100),
      Math.round((totalReturns / totalSales) * 100),
    ],
  };
}

// Helper function to calculate top selling items based on sale line quantities
function calculateTopItems(sales, items) {
  const itemMap = new Map();

  sales.forEach((sale) => {
    (sale.lines || []).forEach((line) => {
      const key = line.itemId ? line.itemId.toString() : `desc:${line.description || 'unknown'}`;
      const current = itemMap.get(key) || { quantity: 0, revenue: 0 };
      current.quantity += line.quantity || 0;
      current.revenue += line.total || 0;
      itemMap.set(key, current);
    });
  });

  const itemById = new Map(items.map((item) => [item._id.toString(), item]));

  const ranked = Array.from(itemMap.entries())
    .map(([key, value]) => {
      const item = key.startsWith('desc:') ? null : itemById.get(key);
      return {
        id: item?._id || key,
        description: item?.description || item?.code || key.replace('desc:', ''),
        code: item?.code || '',
        category: item?.category || 'Uncategorized',
        quantity: value.quantity,
        revenue: value.revenue,
      };
    })
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  return ranked;
}
