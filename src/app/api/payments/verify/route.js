// app/api/payments/verify/route.js
import dbConnect from '../../../../../lib/mongodb';
import Transaction from '../../../../../models/Transaction';
import User from '../../../../../models/User';

export async function POST(req) {
  await dbConnect();

  try {
    const { reference, userId } = await req.json();

    if (!reference || !userId) {
      return new Response(JSON.stringify({ error: "reference and userId required" }), { status: 400 });
    }

    // 1️⃣ Verify transaction with Paystack
    const payRes = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    });
    const payJson = await payRes.json();

    if (!payJson.status) {
      return new Response(JSON.stringify({ error: payJson.message || "Verification failed" }), { status: 400 });
    }

    const payData = payJson.data;
    const auth = payData.authorization || {};

    // 2️⃣ Prepare transaction payload
    const txPayload = {
      user: userId,
      reference: payData.reference,
      amount: payData.amount / 100,
      currency: payData.currency,
      status: payData.status,
      channel: payData.channel,
      gateway_response: payData.gateway_response,
      paid_at: payData.paid_at ? new Date(payData.paid_at) : null,
      plan: payData.plan || null,
      customer_email: payData.customer?.email || null,
      authorization_code: auth.authorization_code || null,
      card_last4: auth.last4 || null,
      card_bin: auth.bin || null,
      card_brand: auth.card_type || auth.brand || null,
      card_type: auth.card_type || null,
      bank: auth.bank || null,
      country_code: auth.country_code || null,
      card_reusable: auth.reusable || false,
      paystack_response: payData,
    };

    // 3️⃣ Save or update transaction
    let transaction = await Transaction.findOne({ user: userId });

    if (transaction) {
      transaction = await Transaction.findByIdAndUpdate(transaction._id, txPayload, { new: true });
    } else {
      transaction = await Transaction.create(txPayload);
    }

    // 4️⃣ Update user subscription info
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        paymentPlan: "Subscription",
        isSubscribed: true,
        subscriptionExpireDate: new Date(new Date().setMonth(new Date().getMonth() + 1)), // extend 1 month
      },
      { new: true }
    );

    return new Response(
      JSON.stringify({ success: true, transaction, user: updatedUser }),
      { status: 200 }
    );
  } catch (err) {
    console.error("Verify error:", err);
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500 });
  }
}
