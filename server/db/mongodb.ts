import mongoose from 'mongoose';

let isConnected = false;

export async function connectMongoDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    isConnected = false;
    return;
  }

  try {
    await mongoose.connect(uri);
    isConnected = true;
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    isConnected = false;
    console.warn('⚠️ MongoDB connection failed, falling back to Local Document DB:', err);
  }
}

export function getIsMongoConnected(): boolean {
  return isConnected;
}
