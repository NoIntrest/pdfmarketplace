"use client";

import React, { useEffect, useState, use } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function ReaderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [isScrollView, setIsScrollView] = useState<boolean>(false);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setPageNumber(1);
  }

  useEffect(() => {
    if (!loading && (!user || !token)) {
      router.push("/login");
    }
  }, [user, token, loading, router]);

  useEffect(() => {
    if (user && token && id) {
      const fetchPdf = async () => {
        try {
          const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";
          const res = await fetch(`${API_BASE_URL}/pdfs/${id}/read`, {
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
          
          if (!res.ok) {
            if (res.status === 403) {
              throw new Error("You must purchase this PDF to read it.");
            }
            throw new Error("Failed to load PDF.");
          }
          
          const data = await res.json();
          setPdfUrl(data.signed_url);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchPdf();
    }
  }, [user, token, id]);

    if (loading || (isLoading && user)) {
      return (
        <div className="flex h-[100dvh] w-full items-center justify-center bg-[#fafafa] dark:bg-[#050505] text-gray-500 dark:text-white/50 transition-colors">
          <div className="flex flex-col items-center gap-4">
            <svg className="animate-spin h-8 w-8 text-[#5ce1aa]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
            </svg>
            <p className="font-mono text-sm tracking-widest uppercase">Decrypting Document...</p>
          </div>
        </div>
      );
    }

  if (error) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#fafafa] dark:bg-[#050505] transition-colors">
        <div className="rounded-[24px] bg-white dark:bg-[#111111] border border-red-500/20 shadow-sm p-12 text-center max-w-md mx-4">
          <div className="mx-auto h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-red-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Access Denied</h3>
          <p className="text-gray-600 dark:text-white/60 mb-8">
            {error}
          </p>
          <Link 
            href="/library"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-gray-900 dark:bg-white px-6 font-medium text-white dark:text-black transition-all hover:scale-[1.02] hover:bg-gray-800 dark:hover:bg-white/90"
          >
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#fafafa] dark:bg-[#050505] transition-colors overflow-hidden">
      {/* Reader Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 dark:border-white/10 bg-white dark:bg-[#111111] px-6 z-10">
        <div className="flex items-center gap-4">
          <Link href="/library" className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/70 transition-colors hover:bg-gray-200 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-gray-500 dark:text-white/50">
            Secure Reader
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsScrollView(!isScrollView)}
            className="flex items-center gap-2 rounded-full bg-gray-100 dark:bg-white/10 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-gray-700 dark:text-white/80 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors border border-gray-200 dark:border-white/10"
          >
            {isScrollView ? "Single Page" : "Scroll View"}
          </button>
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-accent border border-accent/20">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></span>
            Encrypted Connection
          </div>
        </div>
      </header>

      {/* PDF Viewer */}
      <main className="flex-1 w-full h-full relative bg-gray-100 dark:bg-[#1e1e1e] transition-colors flex flex-col overflow-hidden">
        <div 
          className="flex-1 overflow-auto w-full flex justify-center p-4 pb-20"
          onContextMenu={(e) => e.preventDefault()}
        >
          {pdfUrl ? (
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-500">
                  <svg className="animate-spin h-8 w-8 text-[#5ce1aa]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                  </svg>
                  <p className="font-mono text-sm tracking-widest uppercase">Loading Document...</p>
                </div>
              }
              error={
                <div className="text-red-500 font-medium p-4 bg-red-500/10 rounded-xl">
                  Failed to load PDF.
                </div>
              }
            >
              {isScrollView && numPages ? (
                <div className="flex flex-col items-center gap-6">
                  {Array.from(new Array(numPages), (el, index) => (
                    <Page 
                      key={`page_${index + 1}`}
                      pageNumber={index + 1} 
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      className="shadow-xl rounded-sm overflow-hidden bg-white"
                      width={Math.min(typeof window !== 'undefined' ? window.innerWidth - 32 : 600, 800)}
                    />
                  ))}
                </div>
              ) : (
                <Page 
                  pageNumber={pageNumber} 
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="shadow-xl rounded-sm overflow-hidden bg-white"
                  width={Math.min(typeof window !== 'undefined' ? window.innerWidth - 32 : 600, 800)}
                />
              )}
            </Document>
          ) : null}
        </div>

        {/* Pagination Controls */}
        {numPages && !isScrollView && (
          <div className="absolute bottom-0 left-0 w-full p-4 bg-white/80 dark:bg-[#111111]/80 backdrop-blur-md border-t border-gray-200 dark:border-white/10 flex items-center justify-center gap-6 z-50">
            <button
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
              className="p-2 rounded-full text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            
            <span className="font-mono text-sm font-medium text-gray-600 dark:text-gray-300">
              Page {pageNumber} of {numPages}
            </span>
            
            <button
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
              className="p-2 rounded-full text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 disabled:opacity-30 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
