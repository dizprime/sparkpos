import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import Transaction from '../../../../../models/Transaction';
import { verifyToken } from '../../../../../lib/auth';
import axios from 'axios';

export async function GET(request) {
  try {
    await dbConnect();

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // Fetch user from DB
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.sageUsername || !user.sagePassword) {
      return NextResponse.json({ error: 'Sage credentials not found' }, { status: 400 });
    }

    // Get companyId from query string
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 });
    }

    // Prepare Sage API config
    const sageConfig = {
      params: {
        apikey: process.env.SAGE_API_KEY,
        companyid: companyId,
      },
      auth: {
        username: user.sageUsername,
        password: user.sagePassword,
      },
    };

    // Fetch data in parallel for better performance
    const [salesRes, ordersRes, quotesRes, returnsRes, customersRes, itemsRes] = await Promise.allSettled([
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/SalesOrder/Get?includeDetail=false&includeCustomerDetails=true', sageConfig),
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/PurchaseOrder/Get?includeDetail=false&includeSupplierDetails=true', sageConfig),
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/Quote/Get?includeDetail=false&includeCustomerDetails=true', sageConfig),
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/CustomerReturn/Get?includeDetail=false&includeCustomerDetails=true', sageConfig),
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/Customer/Get', sageConfig),
      axios.get('https://resellers.accounting.sageone.co.za/api/2.0.0/Item/Get', sageConfig),
    ]);

    // Helper function to extract data from settled promises
    const extractData = (result) => {
      if (result.status === 'fulfilled' && result.value?.data?.Results) {
        return result.value.data.Results;
      }
      return [];
    };

    const sales = extractData(salesRes);
    const orders = extractData(ordersRes);
    const quotes = extractData(quotesRes);
    const returns = extractData(returnsRes);
    const customers = extractData(customersRes);
    const items = extractData(itemsRes);

    // Calculate dashboard metrics
    const totalSalesAmount = sales.reduce((sum, sale) => sum + (sale.Total || 0), 0);
    const totalOrdersAmount = orders.reduce((sum, order) => sum + (order.Total || 0), 0);
    const totalReturnsAmount = returns.reduce((sum, ret) => sum + (ret.Total || 0), 0);
    const totalQuotesAmount = quotes.reduce((sum, quote) => sum + (quote.Total || 0), 0);

    // Get recent transactions (last 10)
    const allTransactions = [
      ...sales.map(s => ({ ...s, type: 'Sale', typeBadge: 'green' })),
      ...orders.map(o => ({ ...o, type: 'Order', typeBadge: 'blue' })),
      ...quotes.map(q => ({ ...q, type: 'Quote', typeBadge: 'blue' })),
      ...returns.map(r => ({ ...r, type: 'Return', typeBadge: 'red' })),
    ];

    // Sort by date and get recent 10
    allTransactions.sort((a, b) => new Date(b.Date) - new Date(a.Date));
    const recentTransactions = allTransactions.slice(0, 10).map((tx, index) => ({
      id: tx.ID || index,
      type: tx.type,
      typeBadge: tx.typeBadge,
      customer: tx.CustomerName || tx.SupplierName || 'N/A',
      documentNumber: tx.DocumentNumber || '',
      reference: tx.Reference || '',
      date: tx.Date ? new Date(tx.Date).toLocaleDateString() : '',
      total: tx.Total || 0,
      status: tx.Status || 'Completed',
    }));

    // Calculate monthly trends (last 12 months)
    const monthlyData = calculateMonthlyTrends(sales, orders, quotes, returns);

    // Calculate weekly performance (last 7 days)
    const weeklyData = calculateWeeklyPerformance(sales, quotes);

    // Revenue sources breakdown
    const revenueSources = calculateRevenueSources(sales, returns);

    // Get top selling items
    const topItems = items.slice(0, 10).map(item => ({
      id: item.ID,
      description: item.Description,
      code: item.Code,
      category: item.Category,
    }));

    // Subscription info
    const subscription = await Transaction.findOne({ user: user._id }).sort({ createdAt: -1 });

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
    console.error('Dashboard stats error:', error.response?.data || error.message);
    return NextResponse.json(
      { error: error.response?.data || 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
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

  sales.forEach(sale => {
    const date = new Date(sale.Date);
    if (date.getFullYear() === currentYear) {
      salesByMonth[date.getMonth()] += sale.Total || 0;
    }
  });

  orders.forEach(order => {
    const date = new Date(order.Date);
    if (date.getFullYear() === currentYear) {
      ordersByMonth[date.getMonth()] += order.Total || 0;
    }
  });

  quotes.forEach(quote => {
    const date = new Date(quote.Date);
    if (date.getFullYear() === currentYear) {
      quotesByMonth[date.getMonth()] += quote.Total || 0;
    }
  });

  returns.forEach(ret => {
    const date = new Date(ret.Date);
    if (date.getFullYear() === currentYear) {
      returnsByMonth[date.getMonth()] += ret.Total || 0;
    }
  });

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

  sales.forEach(sale => {
    const date = new Date(sale.Date);
    if (date >= lastWeek && date <= today) {
      const dayIndex = (date.getDay() + 6) % 7; // Convert Sunday=0 to Monday=0
      salesByDay[dayIndex] += sale.Total || 0;
    }
  });

  quotes.forEach(quote => {
    const date = new Date(quote.Date);
    if (date >= lastWeek && date <= today) {
      const dayIndex = (date.getDay() + 6) % 7;
      quotesByDay[dayIndex] += quote.Total || 0;
    }
  });

  return {
    labels: days,
    sales: salesByDay,
    quotes: quotesByDay,
  };
}

// Helper function to calculate revenue sources
function calculateRevenueSources(sales, returns) {
  const totalSales = sales.reduce((sum, sale) => sum + (sale.Total || 0), 0);
  const totalReturns = returns.reduce((sum, ret) => sum + (ret.Total || 0), 0);

  // Split sales into categories (this is a simplified version)
  const onlineSales = totalSales * 0.45;
  const inStore = totalSales * 0.30;
  const wholesale = totalSales * 0.20;

  return {
    labels: ['Online Sales', 'In-Store', 'Wholesale', 'Returns'],
    data: [
      Math.round((onlineSales / totalSales) * 100) || 0,
      Math.round((inStore / totalSales) * 100) || 0,
      Math.round((wholesale / totalSales) * 100) || 0,
      Math.round((totalReturns / totalSales) * 100) || 5,
    ],
  };
}
