"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../app/context/CartContext";
import { useAuth } from "../app/context/AuthContext";

type AddToCartButtonProps = {
  document: {
    id: string;
    title: string;
    price: number;
    coverImageUrl: string | null;
  };
  variant?: "small" | "large";
};

export function AddToCartButton({ document, variant = "small" }: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const { purchasedIds } = useAuth();
  const router = useRouter();

  const isPurchased = purchasedIds?.includes(document.id) || document.price === 0;

  if (variant === "large") {
    if (isPurchased) {
      return (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(`/read/${document.id}`);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white dark:bg-[#111111] text-gray-900 dark:text-white border-2 border-gray-200 dark:border-white/10 px-6 py-4 font-bold text-[15px] uppercase tracking-wide shadow-sm transition-all hover:scale-[1.02] hover:bg-gray-50 dark:hover:bg-white/5"
          type="button"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
          </svg>
          Open PDF
        </button>
      );
    }

    return (
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          addToCart({
            id: document.id,
            title: document.title,
            price: document.price,
            coverImageUrl: document.coverImageUrl,
          });
        }}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5ce1aa] hover:bg-[#4bcc96] px-6 py-4 font-bold text-[15px] uppercase tracking-wide text-white shadow-md transition-all hover:scale-[1.02]"
        type="button"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M12 5v14"></path>
          <path d="M5 12h14"></path>
        </svg>
        Add to Cart
      </button>
    );
  }

  if (isPurchased) {
    return (
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          router.push(`/read/${document.id}`);
        }}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-transparent text-gray-700 dark:text-white/80 transition-all hover:bg-gray-200 dark:hover:bg-white/10 hover:scale-105 hover:text-[#5ce1aa] dark:hover:text-[#5ce1aa]"
        type="button"
        aria-label={`Open ${document.title}`}
        title="Open PDF"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
        </svg>
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart({
          id: document.id,
          title: document.title,
          price: document.price,
          coverImageUrl: document.coverImageUrl,
        });
      }}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-transparent text-gray-700 dark:text-white/80 transition-all hover:bg-gray-200 dark:hover:bg-white/10 hover:scale-105 hover:text-[#5ce1aa] dark:hover:text-[#5ce1aa]"
      type="button"
      aria-label={`Add ${document.title} to cart`}
      title="Add to cart"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
        <path d="M12 5v14"></path>
        <path d="M5 12h14"></path>
      </svg>
    </button>
  );
}
