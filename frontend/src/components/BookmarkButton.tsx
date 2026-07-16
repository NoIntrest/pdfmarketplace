"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../app/context/AuthContext";

export function BookmarkButton({ 
  documentId, 
  title 
}: { 
  documentId: string;
  title: string;
}) {
  const { user, token, loading } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      const fetchBookmarks = async () => {
        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1";
          const res = await fetch(`${API_BASE_URL}/users/me/bookmarks`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setIsBookmarked(data.some((b: any) => b.id === documentId));
          }
        } catch (error) {
          console.error("Error fetching bookmarks:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchBookmarks();
    } else if (!loading) {
      setIsLoading(false);
    }
  }, [user, token, loading, documentId]);

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating if wrapped in a link
    e.stopPropagation();

    if (!user || !token) {
      alert("Please log in to add to wishlist.");
      return;
    }

    setIsLoading(true);
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1";

    try {
      if (isBookmarked) {
        // Remove bookmark
        const res = await fetch(`${API_BASE_URL}/users/me/bookmarks/${documentId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) setIsBookmarked(false);
      } else {
        // Add bookmark
        const res = await fetch(`${API_BASE_URL}/users/me/bookmarks/${documentId}`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) setIsBookmarked(true);
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) return null;

  return (
    <button
      onClick={toggleBookmark}
      disabled={isLoading}
      className={`transition-all hover:scale-110 ${
        isBookmarked ? "text-[#5ce1aa] drop-shadow-sm" : "text-gray-300 dark:text-white/30 hover:text-gray-600 dark:hover:text-white"
      }`}
      type="button"
      aria-label={`${isBookmarked ? 'Remove from' : 'Add to'} wishlist: ${title}`}
      title={`${isBookmarked ? 'Remove from' : 'Add to'} wishlist`}
    >
      <svg 
        viewBox="0 0 24 24" 
        fill={isBookmarked ? "currentColor" : "none"} 
        stroke="currentColor" 
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <path d="M7 4h10v16l-5-3-5 3Z" />
      </svg>
    </button>
  );
}
