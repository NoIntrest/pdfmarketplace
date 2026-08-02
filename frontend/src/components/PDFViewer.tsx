"use client";
import React from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

type PDFViewerProps = {
  pdfUrl: string;
  isScrollView: boolean;
  numPages: number | null;
  pageNumber: number;
  onDocumentLoadSuccess: (props: { numPages: number }) => void;
};

export default function PDFViewer({
  pdfUrl,
  isScrollView,
  numPages,
  pageNumber,
  onDocumentLoadSuccess,
}: PDFViewerProps) {
  const windowWidth = typeof window !== "undefined" ? window.innerWidth : 800;
  const width = Math.min(windowWidth - 32, 800);

  return (
    <Document
      file={pdfUrl}
      onLoadSuccess={onDocumentLoadSuccess}
      loading={
        <div className="flex flex-col items-center gap-4 py-20 text-gray-400 dark:text-white/40">
          <svg
            className="animate-spin h-8 w-8 text-[#5ce1aa]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
          </svg>
          <p className="font-mono text-sm tracking-widest uppercase">
            Loading Document...
          </p>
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
              width={width}
            />
          ))}
        </div>
      ) : (
        <Page
          pageNumber={pageNumber}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          className="shadow-xl rounded-sm overflow-hidden bg-white"
          width={width}
        />
      )}
    </Document>
  );
}
