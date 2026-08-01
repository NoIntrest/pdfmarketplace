"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import Link from "next/link";
import { Navbar } from "../../components/Navbar";

export default function ProfilePage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!loading && (!user || !token)) {
      router.push("/login");
    }
    
    if (user) {
      setName(user.name || "");
      // @ts-ignore
      setUsername(user.username || "");
    }
  }, [user, token, loading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ text: "", type: "" });
    
    try {
      const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";
      const res = await fetch(`${API_BASE_URL}/users/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ name, username })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setMessage({ text: "Profile updated successfully!", type: "success" });
        window.location.reload(); // Refresh the page to update Navbar and local state
      } else {
        setMessage({ text: data.detail || "Failed to update profile.", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "An error occurred. Please try again.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || (!user && mounted)) {
    return (
      <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors pb-20">
        <Navbar />
        <div className="flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-500 dark:text-white/50">
            <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
            </svg>
            <p>Loading profile...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors pb-20">
      <Navbar />
      <div className="mx-auto max-w-[800px] px-6 pt-[120px] md:pt-[160px] lg:px-10">
        <div className="mb-10">
          <h1 className="text-[32px] sm:text-[40px] font-medium leading-[1.1] tracking-[-0.03em] text-gray-900 dark:text-white">
            Settings
          </h1>
          <p className="mt-4 text-[16px] text-gray-600 dark:text-white/60">
            Manage your account settings and preferences.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden mb-8">
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold mb-6">Profile Information</h2>
            
            {message.text && (
              <div className={`p-4 rounded-xl mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'}`}>
                {message.text}
              </div>
            )}
            
            <form onSubmit={handleSave} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-white/80">Full Name</label>
                <input 
                  id="name"
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-300 dark:border-white/20 bg-gray-50 dark:bg-black/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] transition-all"
                  placeholder="Enter your name"
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-white/80">Username</label>
                <input 
                  id="username"
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="px-4 py-3 rounded-xl border border-gray-300 dark:border-white/20 bg-gray-50 dark:bg-black/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] transition-all"
                  placeholder="Choose a username"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700 dark:text-white/80">Email</label>
                <input 
                  type="email" 
                  value={user?.email || ""}
                  disabled
                  className="px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-white/50 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 dark:text-white/40 mt-1">Email cannot be changed.</p>
              </div>

              <div className="mt-2 flex justify-end">
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="px-8 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black font-medium hover:bg-gray-800 dark:hover:bg-white/90 transition-all disabled:opacity-70 flex items-center justify-center min-w-[140px]"
                >
                  {isSaving ? (
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" className="opacity-25" />
                      <path d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                    </svg>
                  ) : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden mb-8">
          <div className="p-6 sm:p-8 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">My Library</h2>
              <p className="text-gray-600 dark:text-white/60 text-sm">View and download all your purchased books.</p>
            </div>
            <Link href="/library" className="px-6 py-2.5 rounded-lg border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/5 transition-all text-sm font-medium flex-shrink-0">
              View Purchases
            </Link>
          </div>
        </div>

        {mounted && (
          <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-2xl shadow-sm overflow-hidden mb-8">
            <div className="p-6 sm:p-8 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold mb-2">Appearance</h2>
                <p className="text-gray-600 dark:text-white/60 text-sm">Customize the theme color.</p>
              </div>
              <div className="flex bg-gray-100 dark:bg-white/10 rounded-xl p-1 flex-shrink-0">
                <button 
                  onClick={() => setTheme('light')} 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${theme === 'light' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 dark:text-white/60'}`}
                >
                  Light
                </button>
                <button 
                  onClick={() => setTheme('dark')} 
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${theme === 'dark' ? 'bg-[#222] shadow-sm text-white' : 'text-gray-600 dark:text-white/60'}`}
                >
                  Dark
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
