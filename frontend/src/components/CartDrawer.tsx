"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useCart } from "../app/context/CartContext";
import { useAuth } from "../app/context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch, authHeaders } from "../lib/api";
import { APP_FULL_NAME } from "../lib/config";
import type { RazorpayFailureResponse, RazorpaySuccessResponse } from "../lib/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void;
      open: () => void;
    };
  }
}

type CheckoutOrder = {
  amount: number;
  currency: string;
  order_id: string;
};

const emptySubscribe = () => () => {};

export function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeFromCart, total, clearCart } = useCart();
  const { user, token } = useAuth();
  const router = useRouter();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!mounted) return null;

  const handleCheckout = async () => {
    if (!user || !token) {
      alert("Please login to complete your purchase.");
      setIsCartOpen(false);
      router.push("/login");
      return;
    }

    try {
      setIsProcessing(true);
      const checkoutItems = items.filter(item => item.price > 0);
      
      if (checkoutItems.length === 0) {
        clearCart();
        setIsCartOpen(false);
        alert("Free items processed. Check your library.");
        router.push("/library");
        setIsProcessing(false);
        return;
      }
      
      const orderData = await apiFetch<CheckoutOrder>("/flow/start", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...authHeaders(token),
        },
        body: JSON.stringify({ items: checkoutItems.map(item => ({ id: item.id })) })
      });

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: APP_FULL_NAME,
        description: "Purchase of PDF Documents",
        order_id: orderData.order_id,
        handler: async function (response: RazorpaySuccessResponse) {
          try {
            await apiFetch<unknown>("/flow/verify", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                ...authHeaders(token),
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                items: checkoutItems.map(item => ({ id: item.id }))
              })
            });

            clearCart();
            setIsCartOpen(false);
            alert("Payment successful! Your PDFs are now available in your library.");
            router.push("/library");
          } catch (error) {
            console.error(error);
            alert("Payment verification failed. Please contact support if amount was deducted.");
          }
        },
        prefill: {
          name: user.name || "User",
          email: user.email,
        },
        theme: {
          color: "#818cf8"
        }
      };
      
      if (!window.Razorpay) {
        throw new Error("Payment gateway is still loading or failed to load. Please wait a moment and try again.");
      }
      
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        alert("Payment failed: " + (response.error.description || "Please try again."));
      });
      rzp.open();
    } catch (error: unknown) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Please try again.";
      alert(`Checkout failed: ${message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white dark:bg-[#0a0a0a] shadow-2xl dark:border-l dark:border-white/10 z-[101] transform transition-transform duration-300 ease-in-out flex flex-col ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your Cart</h2>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-white/40">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-16 h-16 mb-4">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <p className="font-medium text-gray-500 dark:text-white/50">Your cart is empty.</p>
              </div>
            ) : (
              <ul className="space-y-6">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-4">
                    <div
                      className="h-16 w-12 flex-shrink-0 rounded-[6px] bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 bg-cover bg-center"
                      style={{
                        backgroundImage: item.coverImageUrl ? `url(${item.coverImageUrl})` : undefined,
                      }}
                    />
                    <div className="flex-1 flex flex-col">
                      <h4 className="text-gray-900 dark:text-white font-bold text-sm line-clamp-2 leading-tight">{item.title}</h4>
                      <p className="text-gray-600 dark:text-white/70 text-sm mt-1 font-semibold">₹{item.price.toLocaleString("en-IN")}</p>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="mt-auto text-left text-[11px] font-bold text-red-500 hover:text-red-600 transition-colors uppercase tracking-wide"
                      >
                        REMOVE
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <div className="p-6 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#111111] transition-colors">
              <div className="flex items-center justify-between mb-6">
                <span className="text-gray-600 dark:text-white/70 font-bold">Subtotal</span>
                <span className="text-gray-900 dark:text-white font-bold text-lg">₹{total.toLocaleString("en-IN")}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={isProcessing}
                className="w-full bg-[#5ce1aa] hover:bg-[#4bcc96] text-white font-bold py-3.5 rounded-xl transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 text-[15px]"
              >
                {isProcessing ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Checkout"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
