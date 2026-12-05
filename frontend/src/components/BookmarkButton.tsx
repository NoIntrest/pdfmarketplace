"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../app/context/AuthContext";
import { apiFetch, authHeaders } from "../lib/api";
import type { Pdf } from "../lib/types";

export function BookmarkButton({ 
  documentId, 
  title,
  initialBookmarked,
  onBookmarkChange,
}: { 
  documentId: string;
  title: string;
  initialBookmarked?: boolean;
  onBookmarkChange?: (documentId: string, isBookmarked: boolean) => void;
}) {
  const { user, token, loading } = useAuth();
  const [fetchedBookmarked, setFetchedBookmarked] = useState(false);
  const [overrideBookmarked, setOverrideBookmarked] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isBookmarked =
    initialBookmarked !== undefined
      ? initialBookmarked
      : (overrideBookmarked ?? fetchedBookmarked);

  useEffect(() => {
    if (initialBookmarked !== undefined || !user || !token) return;

    let cancelled = false;
    apiFetch<Pdf[]>("/users/saved", {
      headers: authHeaders(token),
    })
      .then((data) => {
        if (!cancelled) {
          setFetchedBookmarked(data.some((bookmark) => bookmark.id === documentId));
        }
      })
      .catch((error) => {
        console.error("Error fetching bookmarks:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [initialBookmarked, user, token, documentId]);

  const toggleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating if wrapped in a link
    e.stopPropagation();

    if (!user || !token) {
      alert("Please log in to add to wishlist.");
      return;
    }

    setIsLoading(true);

    try {
      if (isBookmarked) {
        await apiFetch<unknown>(`/users/saved/${documentId}`, {
          method: "DELETE",
          headers: authHeaders(token),
        });
        if (initialBookmarked === undefined) setOverrideBookmarked(false);
        onBookmarkChange?.(documentId, false);
      } else {
        await apiFetch<unknown>(`/users/saved/${documentId}`, {
          method: "POST",
          headers: authHeaders(token),
        });
        if (initialBookmarked === undefined) setOverrideBookmarked(true);
        onBookmarkChange?.(documentId, true);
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
