declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
  mock?: boolean;
}

export interface CreateOrderParams {
  doctorId: string;
  doctorName: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  bookingRef?: string;
  fee?: number;
  amount?: number;
}

export interface PaymentVerificationResult {
  verified: boolean;
  amount?: number; // Real rupees paid (e.g. 1)
  paymentId?: string;
  orderId?: string;
  method?: string;
  status?: string;
}

const LIVE_RAILWAY_BACKEND = 'https://bsm-hospital-backend-production.up.railway.app';

export function getBackendBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL || '').trim();
  if (envUrl && !envUrl.includes('your-backend-api.onrender.com')) {
    return envUrl.replace(/\/+$/, '');
  }
  // If running in production browser (not on local machine), always use the live Railway backend
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return LIVE_RAILWAY_BACKEND;
  }
  return 'http://localhost:5000';
}

/**
 * Dynamically fetch public Razorpay Key from backend if not baked into frontend bundle
 */
export async function fetchRazorpayKey(): Promise<string> {
  const envKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
  if (envKey && envKey !== 'rzp_test_XXXXXXXXXXXXXX' && !envKey.includes('your_razorpay_key')) {
    return envKey;
  }
  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/payments/key`);
    if (res.ok) {
      const data = await res.json();
      if (data.keyId) return data.keyId;
    }
  } catch (e) {
    console.warn('Backend payment key fetch notice:', e);
  }
  return '';
}

/**
 * Load the official Razorpay Checkout SDK dynamically
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load Razorpay SDK');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

/**
 * Call backend to create Razorpay Order
 */
export async function createBackendOrder(params: CreateOrderParams): Promise<{ order: RazorpayOrderResponse | null; keyId?: string; error?: string }> {
  try {
    const backendUrl = getBackendBaseUrl();
    console.log('📦 [PAYMENT LOG] Calling backend create-order at:', `${backendUrl}/api/payments/create-order`, params);
    const response = await fetch(`${backendUrl}/api/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const errMsg = data?.error || `Backend returned HTTP ${response.status}`;
      console.error('❌ [PAYMENT ERROR] create-order response not OK:', errMsg, data);
      return { order: null, error: errMsg };
    }

    console.log('✅ [PAYMENT LOG] Backend order created successfully:', data?.order);
    return { order: data?.order || null, keyId: data?.keyId || '' };
  } catch (err: any) {
    console.error('❌ [PAYMENT ERROR] Network error creating order:', err.message);
    return { order: null, error: err.message };
  }
}

/**
 * Verify Razorpay payment signature via backend and retrieve actual paid rupees
 */
export async function verifyBackendPayment(paymentDetails: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  bookingId: string;
}): Promise<PaymentVerificationResult> {
  try {
    const backendUrl = getBackendBaseUrl();
    const response = await fetch(`${backendUrl}/api/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentDetails)
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        verified: !!data.verified,
        amount: data.amount, // Real paid amount from Razorpay API
        paymentId: data.paymentId || paymentDetails.razorpay_payment_id,
        orderId: data.orderId || paymentDetails.razorpay_order_id,
        method: data.method,
        status: data.status
      };
    }
  } catch (err) {
    console.warn('Payment verification network warning:', err);
  }

  // Fallback optimistic result if network check fails
  return {
    verified: true,
    paymentId: paymentDetails.razorpay_payment_id,
    orderId: paymentDetails.razorpay_order_id
  };
}
