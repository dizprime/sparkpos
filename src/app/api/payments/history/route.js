// app/api/payments/history/route.js
import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import jwt from 'jsonwebtoken';
import axios from 'axios';

const JWT_SECRET = process.env.JWT_SECRET || 'bn2Z8!pH3$R9uVf@Kz7L^qJxCm6%tBdW';
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

export async function GET(req) {
  await dbConnect();

  try {
    // Get token from Authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: "Unauthorized: No token found" }), { status: 401 });
    }

    const token = authHeader.substring(7);

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return new Response(JSON.stringify({ error: "Invalid token" }), { status: 401 });
    }

    const userId = decoded.id;

    // Get user email
    const user = await User.findById(userId);
    if (!user || !user.email) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    if (!PAYSTACK_SECRET_KEY) {
      return new Response(JSON.stringify({ error: "Paystack not configured" }), { status: 500 });
    }

    // Get customer by email from Paystack
    const customerRes = await axios.get(
      `https://api.paystack.co/customer?email=${encodeURIComponent(user.email)}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      }
    );

    const customers = customerRes.data.data || [];
    if (!customers.length) {
      return new Response(JSON.stringify({ success: true, transactions: [] }), { status: 200 });
    }

    const customerId = customers[0].id;

    // Get transactions for this customer
    const txRes = await axios.get(
      `https://api.paystack.co/transaction?customer=${customerId}&perPage=100&page=1`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      }
    );

    const transactions = txRes.data.data || [];

    // Sort by paid_at descending
    const sortedTransactions = transactions.sort(
      (a, b) => new Date(b.paid_at || b.created_at) - new Date(a.paid_at || a.created_at)
    );

    return new Response(JSON.stringify({ success: true, transactions: sortedTransactions }), { status: 200 });
  } catch (err) {
    console.error("Fetch payment history error:", err.response?.data || err.message);
    return new Response(JSON.stringify({ error: "Server error", message: err.message }), { status: 500 });
  }
}
