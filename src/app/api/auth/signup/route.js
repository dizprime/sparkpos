import dbConnect from '../../../../../lib/mongodb';
import User from '../../../../../models/User';
import bcrypt from 'bcryptjs';
import { generateVerificationCode } from '../../../../../lib/auth';
import { sendVerificationEmail } from '../../../../../lib/email';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const {
      firstName,
      lastName,
      email,
      mobileNumber,
      telephoneNumber,
      password,
      whereYouFoundUs,
      country,
      paymentPlan,
      sageUsername,
      sagePassword
    } = await request.json();

    // Validate required fields
    if (!firstName || !lastName || !email || !mobileNumber || !password || !whereYouFoundUs || !country) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const verificationExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user
    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      mobileNumber,
      telephoneNumber,
      password: hashedPassword,
      whereYouFoundUs,
      country,
      paymentPlan: paymentPlan || 'free',
      sageUsername,
      sagePassword,
      emailVerificationCode: verificationCode,
      emailVerificationExpires: verificationExpires,
    });

    await user.save();

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationCode, firstName);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Continue without failing the registration
    }

    return NextResponse.json(
      {
        message: 'User registered successfully. Please check your email for verification code.',
        userId: user._id,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}