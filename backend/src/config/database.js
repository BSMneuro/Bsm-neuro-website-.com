/**
 * backend/src/config/database.js
 * MongoDB connection using Mongoose
 * Usage: import { connectDB } from '../config/database.js';
 * 
 * Requires: MONGODB_URI in .env
 * Example: mongodb+srv://bsmadmin:<password>@cluster0.xxxxx.mongodb.net/bsm_hospital
 */
import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    console.log('MongoDB already connected.');
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('⚠️  MONGODB_URI not set in .env — running without database (in-memory mode)');
    return;
  }

  // Setup connection event handlers
  mongoose.connection.on('connected', () => {
    isConnected = true;
    console.log('✅ MongoDB connected: bsm_hospital database ready on MongoDB Atlas.');
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('⚠️  MongoDB disconnected. Using in-memory store for active requests.');
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error('⚠️  MongoDB connection error:', err.message);
  });

  try {
    await mongoose.connect(uri, {
      dbName: 'bsm_hospital',
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
      autoIndex: true,
      maxPoolSize: 10,
      minPoolSize: 1
    });
    isConnected = mongoose.connection.readyState === 1;
  } catch (err) {
    isConnected = false;
    console.error('❌ MongoDB connection failed:', err.message);
    console.warn('⚠️  Falling back to in-memory data mode.');
  }
}

export function isDBConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

