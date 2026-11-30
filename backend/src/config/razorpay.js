/**
 * backend/src/config/razorpay.js
 * Razorpay SDK initialization
 * 
 * Setup:
 * 1. Register at https://razorpay.com
 * 2. Go to Dashboard → Settings → API Keys → Generate Key
 * 3. Add to .env:
 *    RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
 *    RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
 * 4. Also add to frontend .env:
 *    VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxx
 */
import Razorpay from 'razorpay';

let razorpayInstance = null;

export function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null; // graceful degradation — will use mock in dev
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
  return razorpayInstance;
}

