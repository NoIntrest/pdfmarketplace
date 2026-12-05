"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "../app/context/AuthContext";
import { BookmarkButton } from "./BookmarkButton";
import { ContinueReading } from "./ContinueReading";
import { AddToCartButton } from "./AddToCartButton";
import { apiFetch, authHeaders } from "../lib/api";
import type { Category, DisplayDocument } from "../lib/types";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function coverStyle(index: number) {
  const backgrounds = [
    "radial-gradient(circle at 100% 0%, rgba(129, 140, 248, 0.4), transparent 50%), radial-gradient(circle at 0% 100%, rgba(52, 211, 153, 0.4), transparent 50%)",
    "radial-gradient(circle at 0% 0%, rgba(236, 72, 153, 0.4), transparent 50%), radial-gradient(circle at 100% 100%, rgba(129, 140, 248, 0.4), transparent 50%)",
    "radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.4), transparent 50%), radial-gradient(circle at 50% 100%, rgba(14, 165, 233, 0.4), transparent 50%)",
    "radial-gradient(circle at 0% 50%, rgba(168, 85, 247, 0.4), transparent 50%), radial-gradient(circle at 100% 50%, rgba(236, 72, 153, 0.4), transparent 50%)",
  ];

  return backgrounds[index % backgrounds.length];
}

function Icon({ name, className = "h-4 w-4" }: { name: string; className?: string }) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
  };
  
  if (name === "filter") return <svg {...common}><path d="M4 6h16" /><path d="M7 12h10" /><path d="M10 18h4" /></svg>;
  if (name === "sort") return <svg {...common}><path d="M7 6h10" /><path d="M7 12h7" /><path d="M7 18h4" /></svg>;
  if (name === "folder") return <svg {...common}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /></svg>;
  return null;
}

function HomepageLibraryContent({ initialDocuments, categories = [], apiAvailable = true }: { initialDocuments: DisplayDocument[], categories?: Category[], apiAvailable?: boolean }) {
  const { user, token } = useAuth();
  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get("q") || "";
  
  const [activeTab, setActiveTab] = useState<"all" | "bookmarked">("all");
  const urlCategory = searchParams?.get("category") || "all-documents";
  const [categoryOverride, setCategoryOverride] = useState<{ urlCategory: string; value: string } | null>(null);
  const activeCategory =
    categoryOverride && categoryOverride.urlCategory === urlCategory
      ? categoryOverride.value
      : urlCategory;

  const [savedData, setSavedData] = useState<{
    token: string;
    docs: DisplayDocument[];
    ids: Set<string>;
  } | null>(null);
  const [sortOrder, setSortOrder] = useState<"newest" | "a-z" | "z-a" | "price-low" | "price-high">("newest");
  const [filterMode, setFilterMode] = useState<"all" | "free" | "paid">("all");

  const bookmarks = user && token && savedData?.token === token ? savedData.docs : [];
  const bookmarkIds = user && token && savedData?.token === token ? savedData.ids : new Set<string>();
  const loading = activeTab === "bookmarked" && Boolean(user && token) && savedData?.token !== token;

  useEffect(() => {
    if (!user || !token) return;

    let cancelled = false;
    apiFetch<DisplayDocument[]>("/users/saved", {
      headers: authHeaders(token),
    })
      .then((data) => {
        if (cancelled) return;
        setSavedData({
          token,
          docs: data.map((pdf) => ({
            ...pdf,
            eyebrow: "Saved Document",
          })),
          ids: new Set(data.map((pdf) => pdf.id)),
        });
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setSavedData((prev) =>
            prev?.token === token ? prev : { token, docs: [], ids: new Set() }
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, user, token]);

  const handleBookmarkChange = (documentId: string, isBookmarked: boolean) => {
    if (!token) return;
    setSavedData((current) => {
      const baseDocs = current?.token === token ? current.docs : [];
      const baseIds = current?.token === token ? current.ids : new Set<string>();
      const nextIds = new Set(baseIds);
      if (isBookmarked) {
        nextIds.add(documentId);
      } else {
        nextIds.delete(documentId);
      }
      return {
        token,
        docs: isBookmarked ? baseDocs : baseDocs.filter((document) => document.id !== documentId),
        ids: nextIds,
      };
    });
  };

  const baseDocuments = activeTab === "bookmarked" ? bookmarks : initialDocuments;

  let processedDocuments = [...baseDocuments];

  if (filterMode === "free") {
    processedDocuments = processedDocuments.filter(d => d.price === 0);
  } else if (filterMode === "paid") {
    processedDocuments = processedDocuments.filter(d => (d.price || 0) > 0);
  }

  if (activeCategory !== "all-documents") {
    const cat = categories.find(c => c.slug === activeCategory);
    if (cat) {
      processedDocuments = processedDocuments.filter(d => d.categoryId === cat.id);
    }
  }

  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    processedDocuments = processedDocuments.filter(d => 
      (d.title && d.title.toLowerCase().includes(query)) || 
      (d.description && d.description.toLowerCase().includes(query)) ||
      (d.author && d.author.toLowerCase().includes(query))
    );
  }

  processedDocuments.sort((a, b) => {
    switch (sortOrder) {
      case "a-z": return (a.title || "").localeCompare(b.title || "");
      case "z-a": return (b.title || "").localeCompare(a.title || "");
      case "price-low": return (a.price || 0) - (b.price || 0);
      case "price-high": return (b.price || 0) - (a.price || 0);
      case "newest":
      default:
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
    }
  });

  return (
    <>
      <section id="library" className="mt-4">
        <div className="mb-8 flex flex-col gap-6 border-b border-gray-200 dark:border-white/10 pb-6 transition-colors">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <h2 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white sm:text-[28px]">
                  Explore Resources
                </h2>
                <div className="flex gap-2 text-[14px] sm:ml-4 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar w-full sm:w-auto">
                  <button 
                    onClick={() => setActiveTab("all")}
                    className={`px-4 py-2 rounded-full transition-all font-semibold ${activeTab === "all" ? "bg-[#5ce1aa] text-white shadow-sm" : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/60 hover:bg-gray-200 dark:hover:bg-white/10"}`}
                  >
                    All Documents
                  </button>
                  <button 
                    onClick={() => setActiveTab("bookmarked")}
                    className={`px-4 py-2 rounded-full transition-all font-semibold ${activeTab === "bookmarked" ? "bg-[#5ce1aa] text-white shadow-sm" : "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/60 hover:bg-gray-200 dark:hover:bg-white/10"}`}
                  >
                    Wishlist
                  </button>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[14px] text-gray-700 dark:text-white/80 font-medium">
              <div className="relative">
                <select
                  value={activeCategory}
                  onChange={(e) => setCategoryOverride({ urlCategory, value: e.target.value })}
                  className="appearance-none flex items-center gap-2 rounded-full border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white pl-10 pr-8 py-2.5 transition-all hover:border-gray-400 dark:hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] cursor-pointer max-w-[160px] truncate"
                >
                  <option value="all-documents">All Categories</option>
                  {categories.filter(c => c.slug !== 'all-documents').map(c => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <Icon name="folder" className="h-4 w-4" />
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
              
              <div className="relative">
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value as "all" | "free" | "paid")}
                  className="appearance-none flex items-center gap-2 rounded-full border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white pl-10 pr-8 py-2.5 transition-all hover:border-gray-400 dark:hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] cursor-pointer"
                >
                  <option value="all">All Prices</option>
                  <option value="free">Free Only</option>
                  <option value="paid">Paid Only</option>
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <Icon name="filter" className="h-4 w-4" />
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
              
              <div className="relative">
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as "newest" | "a-z" | "z-a" | "price-low" | "price-high")}
                  className="appearance-none flex items-center gap-2 rounded-full border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white pl-10 pr-8 py-2.5 transition-all hover:border-gray-400 dark:hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="a-z">Title (A-Z)</option>
                  <option value="z-a">Title (Z-A)</option>
                  <option value="price-low">Price (Low to High)</option>
                  <option value="price-high">Price (High to Low)</option>
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <Icon name="sort" className="h-4 w-4" />
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {!apiAvailable ? (
            <div className="col-span-full text-center text-red-500 py-20 border border-red-200 dark:border-red-900/30 rounded-[24px] bg-red-50 dark:bg-red-900/10 flex flex-col items-center">
              <h3 className="text-lg font-bold mb-2">Unable to load documents</h3>
              <p className="text-sm mb-4">Please check your connection and try again.</p>
              <button onClick={() => window.location.reload()} className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-bold rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors w-fit">Retry</button>
            </div>
          ) : loading ? (
            <div className="col-span-full text-center text-gray-500 dark:text-white/50 py-20 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-[24px]">Loading...</div>
          ) : processedDocuments.length === 0 ? (
             <div className="col-span-full text-center text-gray-500 dark:text-white/50 py-20 border border-gray-200 dark:border-white/10 rounded-[24px] bg-gray-50 dark:bg-white/5">
               {activeTab === "bookmarked" ? "Your wishlist is empty." : "No documents found."}
             </div>
          ) : processedDocuments.map((document, index) => (
            <Link href={`/pdf/${document.id}`} key={`library-${activeTab}-${document.id}`} className="block">
              <article className="bg-white dark:bg-[#111111] group rounded-[8px] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-gray-200 dark:border-white/10">
                <div
                  className="aspect-[4/3] border-b border-gray-100 dark:border-white/10 bg-cover bg-center"
                  style={{ 
                    backgroundImage: document.coverImageUrl 
                      ? `url(${document.coverImageUrl})` 
                      : coverStyle(index + 7),
                    backgroundSize: 'cover',
                    backgroundPosition: 'top center'
                  }}
                />
                <div className="p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-bold text-[12px] uppercase tracking-wide text-[#5ce1aa]">
                      {document.eyebrow}
                    </p>
                    <BookmarkButton
                      documentId={document.id}
                      title={document.title}
                      initialBookmarked={bookmarkIds.has(document.id)}
                      onBookmarkChange={handleBookmarkChange}
                    />
                  </div>
                  <h4 className="text-[17px] font-bold leading-tight tracking-tight text-gray-900 dark:text-white line-clamp-2">
                    {document.title}
                  </h4>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-bold text-[16px] text-gray-900 dark:text-white">
                      {document.price > 0 ? priceFormatter.format(document.price) : "Free"}
                    </span>
                    <AddToCartButton document={document} />
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </section>

      <section id="continue-reading" className="mt-16 border-t border-gray-200 dark:border-white/10 pt-10 transition-colors">
        <ContinueReading />
      </section>
    </>
  );
}

export function HomepageLibrary({ initialDocuments, categories = [], apiAvailable = true }: { initialDocuments: DisplayDocument[], categories?: Category[], apiAvailable?: boolean }) {
  return (
    <Suspense fallback={<div className="animate-pulse h-[500px] w-full rounded-[24px] bg-gray-100 dark:bg-white/5 mt-8" />}>
      <HomepageLibraryContent initialDocuments={initialDocuments} categories={categories} apiAvailable={apiAvailable} />
    </Suspense>
  );
}
