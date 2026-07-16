import Link from "next/link";
import { Navbar } from "../components/Navbar";
import { ContinueReading } from "../components/ContinueReading";
import { BookmarkButton } from "../components/BookmarkButton";
import { HomepageLibrary } from "../components/HomepageLibrary";

export const dynamic = 'force-dynamic';

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Pdf = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  coverImageUrl: string | null;
  categoryId: string;
  pageCount: number;
  createdAt: string;
};

type DisplayDocument = Pdf & {
  eyebrow: string;
  author: string;
  verified: boolean;
  progress?: number;
};

type MarketplaceData = {
  apiAvailable: boolean;
  categories: Category[];
  documents: DisplayDocument[];
};

const API_BASE_URL =
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "/api/v1";

const fallbackCategories: Category[] = [];

const fallbackDocuments: DisplayDocument[] = [];

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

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
      fetchJson<Category[]>("/pdfs/categories"),
      fetchJson<Pdf[]>("/pdfs/"),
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

function iconForCategory(slug: string) {
  if (slug.includes("technical")) return "settings";
  if (slug.includes("business")) return "trending";
  if (slug.includes("academic")) return "academic";
  if (slug.includes("legal")) return "legal";
  return "document";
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

function Icon({
  name,
  className = "h-4 w-4",
}: {
  name:
    | "search"
    | "cart"
    | "bell"
    | "document"
    | "settings"
    | "trending"
    | "academic"
    | "legal"
    | "arrow"
    | "plus"
    | "folder"
    | "book"
    | "filter"
    | "sort"
    | "bookmark";
  className?: string;
}) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "cart":
      return (
        <svg {...common}>
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
          <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 7H7" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V20a2 2 0 1 1-4 0v-.2a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H4a2 2 0 1 1 0-4h.2a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V4a2 2 0 1 1 4 0v.2a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6h.2a2 2 0 1 1 0 4h-.2a1 1 0 0 0-.9.6Z" />
        </svg>
      );
    case "trending":
      return (
        <svg {...common}>
          <path d="m3 17 6-6 4 4 7-7" />
          <path d="M14 8h6v6" />
        </svg>
      );
    case "academic":
      return (
        <svg {...common}>
          <path d="m12 4 9 5-9 5-9-5 9-5Z" />
          <path d="M7 12v4c0 1.3 2.2 3 5 3s5-1.7 5-3v-4" />
        </svg>
      );
    case "legal":
      return (
        <svg {...common}>
          <path d="m5 6 14 14" />
          <path d="m9 6 6 6" />
          <path d="M4 10h6" />
          <path d="M14 20h6" />
          <path d="M8 14 4 18" />
          <path d="m20 6-4 4" />
        </svg>
      );
    case "document":
      return (
        <svg {...common}>
          <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v5h5" />
          <path d="M9 13h6" />
          <path d="M9 17h6" />
        </svg>
      );
    case "arrow":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "folder":
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M4 19a2 2 0 0 1 2-2h14" />
          <path d="M6 3h14v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        </svg>
      );
    case "filter":
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M7 12h10" />
          <path d="M10 18h4" />
        </svg>
      );
    case "sort":
      return (
        <svg {...common}>
          <path d="M7 6h10" />
          <path d="M7 12h7" />
          <path d="M7 18h4" />
        </svg>
      );
    case "bookmark":
      return (
        <svg {...common}>
          <path d="M7 4h10v16l-5-3-5 3Z" />
        </svg>
      );
  }
}

function PlaceholderCard() {
  return (
    <article className="glass rounded-[16px] p-4">
      <div className="skeleton-loader h-[17rem] w-full rounded-[12px] border border-white/10" />
      <div className="mt-4 space-y-3">
        <div className="skeleton-loader h-3 w-20 rounded-full" />
        <div className="skeleton-loader h-7 w-3/4 rounded-full" />
        <div className="skeleton-loader h-4 w-full rounded-full" />
        <div className="skeleton-loader h-4 w-4/5 rounded-full" />
        <div className="mt-5 flex items-center justify-between">
          <div className="skeleton-loader h-8 w-24 rounded-full" />
          <div className="skeleton-loader h-10 w-10 rounded-full" />
        </div>
      </div>
    </article>
  );
}


export default async function Home({
  searchParams,
}: {
  searchParams: { category?: string };
}) {
  const { apiAvailable, categories, documents } = await getMarketplaceData();
  const sideCategories =
    categories[0]?.slug === "all-documents"
      ? categories
      : [{ id: "all" as any, name: "All Documents", slug: "all-documents" }, ...categories];
      
  const featuredDocuments = documents.slice(0, 3);
  const totalPages = documents.reduce((sum, document) => sum + (document.pageCount || 0), 0);
  const totalPreviewPages = 0;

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
            <div className="relative h-full flex flex-col justify-center px-8 md:px-16 max-w-3xl">
              <p className="text-white font-bold tracking-[0.15em] text-sm md:text-[15px] uppercase mb-4 drop-shadow-md">
                Welcome to TT
              </p>
              <h1 className="text-[32px] sm:text-[44px] md:text-[54px] font-bold text-white leading-[1.15] mb-8 drop-shadow-lg tracking-tight">
                Where extraordinary authors share their most innovative ideas
              </h1>
              <Link href="#library" className="bg-[#5ce1aa] hover:bg-[#4bcc96] transition-colors text-white font-bold px-8 py-3.5 rounded-full w-fit text-[17px] shadow-lg">
                Explore Now
              </Link>
            </div>
          </div>
        </section>

        <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10">
          <HomepageLibrary initialDocuments={documents} categories={sideCategories} />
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
              <span className="tracking-tighter">TT</span>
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
          © 2026 TT Documents. Engineered for clarity.
        </div>
      </footer>
    </main>
  );
}
