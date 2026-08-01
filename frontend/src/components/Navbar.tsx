"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "../app/context/AuthContext";
import { useCart } from "../app/context/CartContext";
import { CartDrawer } from "./CartDrawer";

export function Navbar() {
  return (
    <Suspense fallback={<nav className="fixed inset-x-0 top-0 z-50 border-b border-gray-200 bg-white h-[120px]"></nav>}>
      <NavbarContent />
    </Suspense>
  );
}

function NavbarContent() {
  const { user, logout } = useAuth();
  const { items, setIsCartOpen } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams?.get("q") || "");
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}#library`);
    } else {
      router.push("/#library");
    }
  };

  const [categories, setCategories] = useState<{id: string, name: string, slug: string}[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";
        const res = await fetch(`${API_BASE_URL}/pdfs/categories`);
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-white/10 transition-colors">
      {/* Top Main Navbar */}
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 sm:px-6 py-4 lg:px-10 gap-4 sm:gap-8">
        
        {/* Left: Logo */}
        <Link href="/" className="text-[26px] font-bold text-gray-900 dark:text-white tracking-tight flex-shrink-0 flex items-center gap-2">
          <div className="h-7 w-7 bg-[#5ce1aa] rounded-full flex items-center justify-center relative overflow-hidden">
            <div className="h-3 w-3 bg-white rounded-full absolute bottom-1 right-1"></div>
            <div className="h-2 w-2 bg-white rounded-full absolute top-1.5 left-1.5"></div>
          </div>
          <span className="tracking-tighter">TT</span>
        </Link>
        
        {/* Center: Search Bar (Desktop & Mobile) */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-[800px] relative">
          <input 
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-2 border-gray-300 dark:border-white/20 rounded-full py-2 pl-6 pr-14 text-gray-900 dark:text-white font-semibold placeholder-gray-500 dark:placeholder-white/40 focus:outline-none focus:border-gray-400 dark:focus:border-white/40 shadow-sm transition-all bg-white dark:bg-[#1a1a1a]"
          />
          <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 aspect-square bg-[#5ce1aa] rounded-full flex items-center justify-center hover:bg-[#4bcc96] transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
        </form>

        {/* Right: User / Cart */}
        <div className="flex items-center gap-5 sm:gap-8 flex-shrink-0">
          
          {user ? (
            <div className="hidden lg:flex items-center gap-4 text-gray-700 dark:text-white/80 font-semibold text-[15px]">
              {user.role?.toLowerCase() === "admin" && (
                <Link href="/admin" className="hover:text-gray-900 dark:hover:text-white transition-colors">Admin</Link>
              )}
              <Link href="/library" className="hover:text-gray-900 dark:hover:text-white transition-colors">Library</Link>
              <button onClick={logout} className="hover:text-gray-900 dark:hover:text-white transition-colors">Logout</button>
              <Link href="/profile" className="h-9 w-9 rounded-full bg-gray-100 dark:bg-white/10 border border-gray-200 dark:border-white/10 overflow-hidden flex items-center justify-center font-bold text-gray-800 dark:text-white uppercase hover:ring-2 hover:ring-[#5ce1aa] transition-all cursor-pointer" title={user.name}>
                {user.name.charAt(0)}
              </Link>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2 text-gray-700 dark:text-white/80 font-semibold text-[15px]">
              <Link href="/login" className="hover:text-gray-900 dark:hover:text-white transition-colors">Log In</Link>
              <span className="text-gray-300 dark:text-white/20">|</span>
              <Link href="/signup" className="hover:text-gray-900 dark:hover:text-white transition-colors">Sign Up</Link>
            </div>
          )}

          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white transition-colors p-1"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"></line></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
              )}
            </button>
          )}

          <button onClick={() => setIsCartOpen(true)} className="relative text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white transition-colors p-1" aria-label="Shopping cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            {items.length > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold text-white shadow-sm border-2 border-white">
                {items.length}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden text-gray-700 dark:text-white/80 hover:text-gray-900 dark:hover:text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
              {isMobileMenuOpen ? (
                <><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></>
              ) : (
                <><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></>
              )}
            </svg>
          </button>
        </div>
      </div>
      
      {/* Mobile Search Bar (Only shows on smaller screens) */}
      <div className="md:hidden px-4 pb-4">
        <form onSubmit={handleSearchSubmit} className="flex relative">
          <input 
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-2 border-gray-300 dark:border-white/20 rounded-full py-2 pl-5 pr-12 text-gray-900 dark:text-white font-semibold placeholder-gray-500 dark:placeholder-white/40 focus:outline-none focus:border-gray-400 dark:focus:border-white/40 bg-white dark:bg-[#1a1a1a] text-sm"
          />
          <button type="submit" className="absolute right-1 top-1 bottom-1 aspect-square bg-[#5ce1aa] rounded-full flex items-center justify-center text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
        </form>
      </div>

      {/* Bottom Sub-Navbar (Categories) */}
      <div className="border-t border-gray-100 dark:border-white/10 hidden md:block bg-[#fafafa] dark:bg-[#111111] transition-colors">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10 flex items-center gap-8 overflow-x-auto whitespace-nowrap py-3 hide-scrollbar text-[14px] font-bold text-gray-600 dark:text-white/60">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/?category=${cat.slug}#library`} className="hover:text-gray-900 dark:hover:text-white transition-colors">
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      <CartDrawer />

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-white/10 px-4 py-4 flex flex-col gap-4 shadow-lg">
          <Link href="/library" onClick={() => setIsMobileMenuOpen(false)} className="text-[15px] font-bold text-gray-800 dark:text-white">Library</Link>
          <hr className="border-gray-100 dark:border-white/10" />
          {categories.map((cat) => (
            <Link key={cat.id} href={`/?category=${cat.slug}#library`} onClick={() => setIsMobileMenuOpen(false)} className="text-[14px] font-semibold text-gray-600 dark:text-white/60 hover:text-gray-900 dark:hover:text-white">{cat.name}</Link>
          ))}
          <hr className="border-gray-100 dark:border-white/10" />
          {user ? (
            <>
              {user.role?.toLowerCase() === "admin" && (
                <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="text-[15px] font-bold text-gray-800 dark:text-white">Admin</Link>
              )}
              <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="text-[15px] font-bold text-left text-gray-800 dark:text-white">Logout</button>
            </>
          ) : (
            <div className="flex gap-4">
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-[15px] font-bold text-gray-800 dark:text-white">Log In</Link>
              <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)} className="text-[15px] font-bold text-gray-800 dark:text-white">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
