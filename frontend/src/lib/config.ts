export const APP_NAME = "TT";
export const APP_FULL_NAME = "TT PDF Marketplace";

const IS_PROD = process.env.NODE_ENV === 'production';
const PROD_BACKEND_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";

export const API_BASE_URL = typeof window === 'undefined' 
  ? (process.env.API_BASE_URL || (process.env.NEXT_PUBLIC_API_BASE_URL?.startsWith('http') ? process.env.NEXT_PUBLIC_API_BASE_URL : (IS_PROD ? PROD_BACKEND_URL : "http://127.0.0.1:8000/api/v1"))) 
  : (process.env.NEXT_PUBLIC_API_BASE_URL || (IS_PROD ? PROD_BACKEND_URL : "/api/v1"));

export const CART_STORAGE_KEY = "tt-cart";
export const LEGACY_CART_STORAGE_KEY = "precision-cart";
