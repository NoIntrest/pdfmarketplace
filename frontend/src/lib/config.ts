export const APP_NAME = "TT";
export const APP_FULL_NAME = "TT PDF Marketplace";

const PROD_BACKEND_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";

// In production (Vercel), always hit the backend directly.
// In development, use the local Next.js proxy at /api/v1.
export const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? PROD_BACKEND_URL
  : (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1");

export const CART_STORAGE_KEY = "tt-cart";
export const LEGACY_CART_STORAGE_KEY = "precision-cart";
