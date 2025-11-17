import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env.local'
  );
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000, // 10 seconds timeout
      socketTimeoutMS: 45000,
    };

    try {
      console.log('🔌 Connecting to MongoDB...');
      console.log('📍 URI:', MONGODB_URI.replace(/\/\/.*:.*@/, '//<credentials>@'));
      
      cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
        console.log('✅ MongoDB connected successfully');
        return mongoose;
      });
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      cached.promise = null;
      throw error;
    }
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('❌ Failed to establish MongoDB connection:', e.message);
    throw new Error(
      'Unable to connect to MongoDB. Please check:\n' +
      '1. Your internet connection\n' +
      '2. MongoDB Atlas cluster is active (not paused)\n' +
      '3. Your IP is whitelisted in MongoDB Atlas\n' +
      '4. Connection string is correct\n' +
      `Error: ${e.message}`
    );
  }

  return cached.conn;
}

export default dbConnect;