import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import { generateVerificationCode } from '../../../../../lib/auth';
import { sendPasswordResetEmail } from '../../../../../lib/email';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if email exists or not for security
      return NextResponse.json(
        { message: 'If an account with that email exists, a reset code has been sent.' },
        { status: 200 }
      );
    }

    // Generate reset code
    const resetCode = generateVerificationCode();
    const resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save reset code to user
    user.passwordResetCode = resetCode;
    user.passwordResetExpires = resetExpires;
    user.updatedAt = Date.now();

    await user.save();

    // Send reset email
    try {
      await sendPasswordResetEmail(email, resetCode, user.firstName);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      return NextResponse.json(
        { error: 'Failed to send reset email' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Password reset code sent to your email' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Password reset request error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}