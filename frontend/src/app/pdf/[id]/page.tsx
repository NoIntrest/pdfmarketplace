import { Navbar } from "../../../components/Navbar";
import { AddToCartButton } from "../../../components/AddToCartButton";
import Link from "next/link";
import { notFound } from "next/navigation";

const API_BASE_URL = process.env.API_BASE_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://pdfmarketplace-backend.vercel.app/api/v1";

type Pdf = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  coverImageUrl: string | null;
  categoryId: string;
  pageCount: number;
  createdAt: string;
  author?: string;
  verified?: boolean;
};

async function getPdfDetails(id: string): Promise<Pdf> {
  const url = `${API_BASE_URL}/pdfs/${id}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    if (res.status === 404) notFound();
    throw new Error("Failed to fetch PDF");
  }
  return res.json();
}

export default async function PdfDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let document;
  try {
    document = await getPdfDetails(id);
  } catch (error) {
    notFound();
  }

  const priceFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors pb-20">
      <Navbar />

      <div className="mx-auto max-w-[1200px] px-6 pt-[120px] md:pt-[160px] lg:px-10">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-[12px] uppercase tracking-[0.16em] text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M19 12H5"></path>
              <path d="M12 19l-7-7 7-7"></path>
            </svg>
            Back to Library
          </Link>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
          {/* Left Column: Cover Image & Description */}
          <div className="flex flex-col gap-10">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 shadow-md">
              <div 
                className="absolute inset-0 bg-cover bg-top transition-transform duration-700 hover:scale-105"
                style={{ 
                  backgroundImage: document.coverImageUrl 
                    ? `url(${document.coverImageUrl})`
                    : "radial-gradient(circle at 100% 0%, rgba(92, 225, 170, 0.4), transparent 50%), radial-gradient(circle at 0% 100%, rgba(92, 225, 170, 0.2), transparent 50%)"
                }}
              />
            </div>

            <div>
              <h2 className="text-[24px] font-bold tracking-tight text-gray-900 dark:text-white">About this document</h2>
              <div className="mt-6 space-y-6 text-[16px] leading-[1.8] text-gray-700 dark:text-white/80 font-medium">
                {document.description ? (
                  <p>{document.description}</p>
                ) : (
                  <p>A premium document engineered for clarity and high-performance digital reading.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Details Card */}
          <div>
            <div className="sticky top-[120px] rounded-[24px] bg-white dark:bg-[#0a0a0a] p-8 shadow-lg border border-gray-200 dark:border-white/10 transition-colors">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#5ce1aa]/10 px-3 py-1 font-bold text-[11px] uppercase tracking-[0.14em] text-[#5ce1aa] border border-[#5ce1aa]/20">
                PDF Document
              </div>
              
              <h1 className="mt-2 text-[32px] sm:text-[40px] font-bold leading-tight tracking-tight text-gray-900 dark:text-white drop-shadow-sm">
                {document.title}
              </h1>

              <div className="mt-6 flex flex-col gap-4 border-y border-gray-200 dark:border-white/10 py-6">
                <div className="flex items-center justify-between font-bold text-[12px] uppercase tracking-[0.1em] text-gray-500 dark:text-white/50">
                  <span>Author</span>
                  <span className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#5ce1aa]" />
                    Verified Author
                  </span>
                </div>
                <div className="flex items-center justify-between font-bold text-[12px] uppercase tracking-[0.1em] text-gray-500 dark:text-white/50">
                  <span>Length</span>
                  <span className="text-gray-900 dark:text-white">{document.pageCount || 10} Pages</span>
                </div>
                <div className="flex items-center justify-between font-bold text-[12px] uppercase tracking-[0.1em] text-gray-500 dark:text-white/50">
                  <span>Format</span>
                  <span className="text-gray-900 dark:text-white">PDF / High Fidelity</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <span className="text-[32px] font-bold tracking-tight text-gray-900 dark:text-white">
                  {document.price > 0 ? priceFormatter.format(document.price) : "Free"}
                </span>
              </div>

              <div className="mt-8 flex flex-col gap-4">
                <div className="w-full flex justify-center">
                  <AddToCartButton document={document} variant="large" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
