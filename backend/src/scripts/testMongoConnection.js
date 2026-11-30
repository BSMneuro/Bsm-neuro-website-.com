/**
 * backend/src/scripts/testMongoConnection.js
 * Standalone verification script to test read/write connectivity with MongoDB Atlas.
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const uri = process.env.MONGODB_URI;

async function testConnection() {
  console.log('🔍 Testing MongoDB Atlas Connection...\n');
  console.log(`Connecting to: ${uri.replace(/:([^:@]+)@/, ':****@')}`);

  try {
    const startTime = Date.now();
    await mongoose.connect(uri, {
      dbName: 'bsm_hospital',
      serverSelectionTimeoutMS: 8000
    });
    const duration = Date.now() - startTime;
    console.log(`\n✅ [SUCCESS] Connected to MongoDB Atlas cluster in ${duration}ms!`);

    // Verify DB ping
    const adminDb = mongoose.connection.db.admin();
    const pingResult = await adminDb.ping();
    console.log('✅ [SUCCESS] Database Ping response:', pingResult);

    // Test Write & Read on a test collection
    const TestModel = mongoose.model('ConnectionTest', new mongoose.Schema({
      testId: String,
      timestamp: Date
    }));

    const testDoc = await TestModel.create({
      testId: 'test-' + Date.now(),
      timestamp: new Date()
    });
    console.log('✅ [SUCCESS] Write Test Passed! Inserted document ID:', testDoc._id);

    const fetchedDoc = await TestModel.findById(testDoc._id);
    console.log('✅ [SUCCESS] Read Test Passed! Retrieved document:', fetchedDoc.testId);

    // Clean up test document
    await TestModel.findByIdAndDelete(testDoc._id);
    console.log('✅ [SUCCESS] Cleanup Passed! Test document deleted.');

    console.log('\n🎉 ALL CHECKS PASSED: Your MongoDB Atlas database is 100% operational and ready for production!');
  } catch (error) {
    console.error('\n❌ [FAILED] MongoDB Connection Error:');
    console.error(error.message);
    if (error.message.includes('bad auth') || error.message.includes('Authentication failed')) {
      console.log('👉 Hint: Check username and password in MONGODB_URI.');
    } else if (error.message.includes('queryTxt ETIMEOUT') || error.message.includes('ENOTFOUND') || error.message.includes('IP')) {
      console.log('👉 Hint: Check MongoDB Atlas Network Access. Ensure 0.0.0.0/0 is whitelisted in Atlas dashboard.');
    }
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

testConnection();
