// app/api/payments/all-transactions/route.js
import dbConnect from '../../../../../lib/mongodb';
import Transaction from '../../../../../models/Transaction';

export async function GET() {
  await dbConnect();

  try {
    // Find all transactions, sort by latest first, and populate user
    const transactions = await Transaction.find()
      .populate("user", "firstName lastName email") // only bring needed fields
      .sort({ createdAt: -1 });

    return new Response(
      JSON.stringify({ success: true, transactions }),
      { status: 200 }
    );
  } catch (err) {
    console.error("Fetch transactions error:", err);
    return new Response(
      JSON.stringify({ success: false, error: "Server error" }),
      { status: 500 }
    );
  }
}
