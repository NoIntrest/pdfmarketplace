"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "../../components/Navbar";

interface Pdf {
  id: string;
  title: string;
  description: string;
  price: number;
  coverImageUrl?: string;
  pageCount: number;
  slug: string;
}

export default function LibraryPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"purchases" | "wishlist">("purchases");
  const [purchases, setPurchases] = useState<Pdf[]>([]);
  const [bookmarks, setBookmarks] = useState<Pdf[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!user || !token)) {
      router.push("/login");
    }
  }, [user, token, loading, router]);

  useEffect(() => {
    if (user && token) {
      const fetchData = async () => {
        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1";
          
          const [purchasesRes, bookmarksRes] = await Promise.all([
            fetch(`${API_BASE_URL}/users/me/purchases`, {
              headers: { "Authorization": `Bearer ${token}` }
            }),
            fetch(`${API_BASE_URL}/users/me/bookmarks`, {
              headers: { "Authorization": `Bearer ${token}` }
            })
          ]);
          
          if (purchasesRes.ok) {
            setPurchases(await purchasesRes.json());
          }
          
          if (bookmarksRes.ok) {
            setBookmarks(await bookmarksRes.json());
          }
        } catch (error) {
          console.error("Error fetching library data:", error);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchData();
    }
  }, [user, token]);

  if (loading || (isLoading && user)) {
    return (
      <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors pb-20">
        <Navbar />
        <div className="flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-500 dark:text-white/50">
            <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
            </svg>
            <p>Loading your library...</p>
          </div>
        </div>
      </main>
    );
  }

  const displayItems = activeTab === "purchases" ? purchases : bookmarks;
  const emptyMessage = activeTab === "purchases" 
    ? "You haven't purchased any PDFs yet. Head back to the homepage to discover premium resources."
    : "Your wishlist is empty. Browse the marketplace and bookmark items to save them for later.";

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors pb-20">
      <Navbar />
      <div className="mx-auto max-w-[1200px] px-6 pt-[120px] md:pt-[160px] lg:px-10">
        <div className="mb-12 border-b border-gray-200 dark:border-white/10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-[32px] sm:text-[40px] font-medium leading-[1.1] tracking-[-0.03em] text-gray-900 dark:text-white">
              Your Library
            </h1>
            <p className="mt-4 text-[16px] text-gray-600 dark:text-white/60">
              Access your purchased PDFs and saved wishlist.
            </p>
          </div>
          
          <div className="flex gap-4 p-1 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 w-fit">
            <button 
              onClick={() => setActiveTab("purchases")}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "purchases" 
                  ? "bg-white text-gray-900 dark:text-black shadow-md" 
                  : "text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/5"
              }`}
            >
              Purchases
            </button>
            <button 
              onClick={() => setActiveTab("wishlist")}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === "wishlist" 
                  ? "bg-white text-gray-900 dark:text-black shadow-md" 
                  : "text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/5"
              }`}
            >
              Wishlist
            </button>
          </div>
        </div>

        {displayItems.length === 0 ? (
          <div className="rounded-[24px] bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 shadow-sm p-12 text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
              {activeTab === "purchases" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 text-gray-400 dark:text-white/30">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 text-gray-400 dark:text-white/30">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10v16l-5-3-5 3Z" />
                </svg>
              )}
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">No documents found</h3>
            <p className="text-gray-500 dark:text-white/50 mb-8 max-w-sm mx-auto">
              {emptyMessage}
            </p>
            <Link 
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-gray-900 dark:bg-white px-6 font-medium text-white dark:text-black transition-all hover:scale-[1.02] hover:bg-gray-800 dark:hover:bg-white/90"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayItems.map((pdf) => (
              <Link 
                key={pdf.id} 
                href={activeTab === "purchases" ? `/read/${pdf.id}` : `/pdf/${pdf.id}`} 
                className="group relative flex flex-col rounded-[24px] bg-white dark:bg-[#111111] p-6 transition-all duration-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:-translate-y-1 hover:shadow-2xl dark:hover:shadow-white/5 cursor-pointer h-full border border-gray-200 dark:border-white/10"
              >
                <div 
                  className="aspect-[3/4] w-full overflow-hidden rounded-[16px] bg-gray-100 dark:bg-white/5 border border-gray-100 dark:border-white/10 mb-6 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.02]"
                  style={{
                    backgroundImage: pdf.coverImageUrl ? `url(${pdf.coverImageUrl})` : undefined,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-end justify-center pb-6">
                    <span className="bg-white/90 dark:bg-white/20 backdrop-blur-md text-gray-900 dark:text-white px-4 py-2 rounded-full text-sm font-medium border border-white/20 dark:border-white/30 flex items-center gap-2">
                      {activeTab === "purchases" ? "Read Now" : "View Details"}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col flex-grow">
                  <h3 className="text-lg font-medium tracking-tight text-gray-900 dark:text-white line-clamp-2 mb-2 group-hover:text-[#5ce1aa] transition-colors">
                    {pdf.title}
                  </h3>

                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
