export const APP_NAME = "TT";
export const APP_FULL_NAME = "TT PDF Marketplace";

export const API_BASE_URL = typeof window === 'undefined' ? (process.env.API_BASE_URL || (process.env.NEXT_PUBLIC_API_BASE_URL?.startsWith('http') ? process.env.NEXT_PUBLIC_API_BASE_URL : "http://127.0.0.1:8000/api/v1")) : (process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1");

export const CART_STORAGE_KEY = "tt-cart";
export const LEGACY_CART_STORAGE_KEY = "precision-cart";
