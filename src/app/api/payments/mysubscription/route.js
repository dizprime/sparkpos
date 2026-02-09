// app/api/payments/mysubscription/route.js
import dbConnect from '../../../../../lib/mongodb';
import Transaction from '../../../../../models/Transaction';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'bn2Z8!pH3$R9uVf@Kz7L^qJxCm6%tBdW';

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

    // 3️⃣ Fetch transaction for this user
    const transaction = await Transaction.findOne({ user: userId });

    if (!transaction) {
      return new Response(JSON.stringify({ error: "No transaction found for this user" }), { status: 404 });
    }

    return new Response(JSON.stringify({ success: true, transaction }), { status: 200 });
  } catch (err) {
    console.error("Fetch mysubscription error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
