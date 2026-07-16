"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../app/context/AuthContext";

interface Pdf {
  id: string;
  title: string;
  description: string;
  coverImageUrl?: string;
}

function coverStyle(index: number) {
  const backgrounds = [
    "radial-gradient(circle at 100% 0%, rgba(129, 140, 248, 0.4), transparent 50%), radial-gradient(circle at 0% 100%, rgba(52, 211, 153, 0.4), transparent 50%)",
    "radial-gradient(circle at 0% 0%, rgba(236, 72, 153, 0.4), transparent 50%), radial-gradient(circle at 100% 100%, rgba(129, 140, 248, 0.4), transparent 50%)",
    "radial-gradient(circle at 50% 0%, rgba(52, 211, 153, 0.4), transparent 50%), radial-gradient(circle at 50% 100%, rgba(14, 165, 233, 0.4), transparent 50%)",
    "radial-gradient(circle at 0% 50%, rgba(168, 85, 247, 0.4), transparent 50%), radial-gradient(circle at 100% 50%, rgba(236, 72, 153, 0.4), transparent 50%)",
  ];
  return backgrounds[index % backgrounds.length];
}

export function ContinueReading() {
  const { user, token, loading } = useAuth();
  const [purchases, setPurchases] = useState<Pdf[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      const fetchPurchases = async () => {
        try {
          const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1";
          const res = await fetch(`${API_BASE_URL}/users/me/purchases`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setPurchases(data);
          }
        } catch (error) {
          console.error("Error fetching continue reading:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchPurchases();
    } else if (!loading) {
      setIsLoading(false);
    }
  }, [user, token, loading]);

  if (isLoading || loading) {
    return (
      <div>
        <h3 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Continue Reading</h3>
        <div className="mt-6 text-gray-500 dark:text-white/50 text-sm font-medium">Loading your documents...</div>
      </div>
    );
  }

  if (!user || purchases.length === 0) {
    return (
      <div>
        <h3 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">Continue Reading</h3>
        <div className="mt-6 rounded-[20px] bg-gray-50 dark:bg-[#111111] p-6 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 font-medium text-sm">
          You haven't purchased any documents yet.
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-[22px] font-bold tracking-tight text-gray-900 dark:text-white">
        Continue Reading
      </h3>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {purchases.slice(0, 4).map((document, index) => (
          <Link href={`/read/${document.id}`} key={`continue-${document.id}`} className="block">
            <article className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 group rounded-[20px] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-2xl dark:hover:border-white/20">
              <div
                className="aspect-[4/3] border-b border-gray-100 dark:border-white/10 opacity-90 transition-opacity group-hover:opacity-100 bg-cover bg-center"
                style={{ 
                  backgroundImage: document.coverImageUrl ? `url(${document.coverImageUrl})` : coverStyle(index + 4) 
                }}
              />
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-[8px] bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-transparent px-3 py-1 font-bold text-[11px] uppercase tracking-[0.14em] text-gray-600 dark:text-white/90">
                    PDF
                  </span>
                  <span className="font-bold text-[12px] uppercase tracking-wide text-[#5ce1aa]">
                    Resume
                  </span>
                </div>
                <h4 className="text-[20px] font-bold tracking-tight text-gray-900 dark:text-white line-clamp-1">
                  {document.title}
                </h4>
                <p className="mt-2 text-[15px] text-gray-600 dark:text-white/60 font-medium line-clamp-1">
                  {document.description}
                </p>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
