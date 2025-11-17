import dbConnect from '../../../../lib/mongodb';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ 
      message: 'Database connected successfully',
      timestamp: new Date().toISOString(),
      status: 'connected'
    });
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json({ 
      error: 'Database connection failed', 
      details: error.message,
      timestamp: new Date().toISOString(),
      status: 'failed'
    }, { status: 500 });
  }
}