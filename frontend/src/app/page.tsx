import Link from "next/link";
import { Navbar } from "../components/Navbar";
import { HomepageLibrary } from "../components/HomepageLibrary";
import { apiFetch } from "../lib/api";
import { APP_NAME } from "../lib/config";
import type { Category, DisplayDocument, Pdf } from "../lib/types";

export const revalidate = 60; // ISR: regenerate page every 60 seconds

type MarketplaceData = {
  apiAvailable: boolean;
  categories: Category[];
  documents: DisplayDocument[];
};

const fallbackCategories: Category[] = [];

const fallbackDocuments: DisplayDocument[] = [];

function createDisplayDocuments(
  pdfs: Pdf[],
  categories: Category[],
): DisplayDocument[] {
  const fallbackByCategory = new Map(
    fallbackDocuments.map((document) => [document.categoryId, document]),
  );
  const categoryMap = new Map(categories.map((category) => [category.id, category.name]));

  return pdfs.map((pdf, index) => {
    const fallback = fallbackByCategory.get(pdf.categoryId) ?? 
      (fallbackDocuments.length > 0 ? fallbackDocuments[index % fallbackDocuments.length] : { author: 'Unknown', verified: false, progress: 0 });
    const categoryName = categoryMap.get(pdf.categoryId) ?? "All Documents";

    return {
      ...pdf,
      eyebrow:
        categoryName === "All Documents" ? "Document" : categoryName.replace(/ Templates$/, ""),
      author: fallback.author,
      verified: fallback.verified,
      progress: fallback.progress,
    };
  });
}

async function getMarketplaceData(): Promise<MarketplaceData> {
  try {
    const [categories, pdfs] = await Promise.all([
      apiFetch<Category[]>("/pdfs/categories", { next: { revalidate: 60 } } as RequestInit),
      apiFetch<Pdf[]>("/pdfs", { next: { revalidate: 60 } } as RequestInit),
    ]);

    if (categories.length === 0 && pdfs.length === 0) {
      return {
        apiAvailable: false,
        categories: fallbackCategories,
        documents: fallbackDocuments,
      };
    }

    const usableCategories =
      categories.length > 0 ? categories : fallbackCategories.slice(1);

    return {
      apiAvailable: true,
      categories: usableCategories,
      documents:
        pdfs.length > 0
          ? createDisplayDocuments(pdfs, usableCategories)
          : fallbackDocuments,
    };
  } catch {
    return {
      apiAvailable: false,
      categories: fallbackCategories,
      documents: fallbackDocuments,
    };
  }
}

export default async function Home() {
  const { categories, documents, apiAvailable } = await getMarketplaceData();
  const sideCategories =
    categories[0]?.slug === "all-documents"
      ? categories
      : [{ id: "all", name: "All Documents", slug: "all-documents" }, ...categories];

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors">
      <Navbar />

      <div className="mx-auto flex max-w-[1500px] pt-[135px] flex-col">
        {/* HERO SECTION */}
        <section className="px-5 sm:px-8 lg:px-10 mt-6">
          <div className="relative w-full overflow-hidden rounded-[24px] bg-gray-900 h-[380px] md:h-[450px]">
            {/* Background Image */}
            <div 
              className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60 mix-blend-overlay" 
              style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=2070&auto=format&fit=crop")' }}
            />
            {/* Gradient Overlay for Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/60 to-transparent" />
            
            {/* Content */}
            <div className="relative h-full flex flex-col justify-center px-5 sm:px-8 md:px-16 max-w-full overflow-hidden break-words">
              <p className="text-white font-bold tracking-[0.15em] text-xs sm:text-sm md:text-[15px] uppercase mb-4 drop-shadow-md">
                Welcome to {APP_NAME}
              </p>
              <h1 className="text-[26px] sm:text-[38px] md:text-[54px] font-bold text-white leading-[1.15] mb-8 drop-shadow-lg tracking-tight max-w-full break-words">
                Where extraordinary authors share their most innovative ideas
              </h1>
              <Link href="#library" className="bg-[#5ce1aa] hover:bg-[#4bcc96] transition-colors text-white font-bold px-8 py-3.5 rounded-full w-fit text-[17px] shadow-lg">
                Explore Now
              </Link>
            </div>
          </div>
        </section>

        <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10">
          <HomepageLibrary initialDocuments={documents} categories={sideCategories} apiAvailable={apiAvailable} />
        </section>
      </div>

      <footer className="mt-14 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0a0a0a] transition-colors">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-8 px-6 py-12 lg:flex-row lg:items-start lg:justify-between lg:px-10">
          <div>
            <h2 className="text-[24px] font-bold tracking-[-0.03em] text-gray-900 dark:text-white flex items-center gap-2">
              <div className="h-6 w-6 bg-[#5ce1aa] rounded-full flex items-center justify-center relative overflow-hidden">
                <div className="h-2.5 w-2.5 bg-white rounded-full absolute bottom-1 right-1"></div>
                <div className="h-1.5 w-1.5 bg-white rounded-full absolute top-1.5 left-1.5"></div>
              </div>
              <span className="tracking-tighter">{APP_NAME}</span>
            </h2>
            <p className="mt-4 max-w-sm text-[15px] leading-7 text-gray-600 dark:text-white/60 font-medium">
              Engineered for clarity. High-performance digital reading materials
              with an editorial, distraction-free finish.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-[15px] font-semibold text-gray-500 dark:text-white/50">
            <a className="transition-colors hover:text-gray-900 dark:hover:text-white" href="#">
              Terms of Service
            </a>
            <a className="transition-colors hover:text-gray-900 dark:hover:text-white" href="#">
              Privacy Policy
            </a>
            <a className="transition-colors hover:text-gray-900 dark:hover:text-white" href="#">
              Affiliate Program
            </a>
            <a className="transition-colors hover:text-gray-900 dark:hover:text-white" href="#">
              Support
            </a>
            <a className="transition-colors hover:text-gray-900 dark:hover:text-white" href="#">
              API Docs
            </a>
          </div>
        </div>
        <div className="mx-auto max-w-[1500px] border-t border-gray-100 dark:border-white/10 px-6 py-7 font-mono text-[13px] uppercase tracking-[0.1em] text-gray-400 dark:text-white/40 font-semibold lg:px-10">
          © 2026 {APP_NAME} Documents. Engineered for clarity.
        </div>
      </footer>
    </main>
  );
}
