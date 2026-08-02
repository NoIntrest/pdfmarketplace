"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../context/supabaseClient";
import BackButton from "../../components/BackButton";
import { APP_NAME } from "../../lib/config";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleSignup = async () => {
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        }
      });
      if (error) throw error;
      setSuccessMsg("Check your email for the confirmation link.");
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors py-24 px-6 relative overflow-hidden flex flex-col items-center justify-center">
      {/* Background Orbs (Optimized for performance) */}
      <div className="absolute top-10 left-10 w-[500px] h-[500px] bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-accent/20 to-transparent rounded-full opacity-50 pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-accent-deep/20 to-transparent rounded-full opacity-50 pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10 px-4 sm:px-0">
        <div className="mb-4">
          <BackButton />
        </div>
        <div className="mb-8 text-center">
          <Link href="/" className="text-3xl font-semibold text-gray-900 dark:text-white drop-shadow-md tracking-tight inline-block mb-6">
            {APP_NAME}
          </Link>
          <h1 className="text-2xl font-medium text-gray-900 dark:text-white tracking-tight">Create an account</h1>
          <p className="text-gray-500 dark:text-white/50 mt-2 text-sm">Sign up to get started</p>
        </div>

        <div className="bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-[24px] p-5 sm:p-8 shadow-2xl flex flex-col gap-5">
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-sm text-center">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-200 text-sm text-center">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleEmailSignup} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] transition-all"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] transition-all"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#5ce1aa] hover:bg-[#4bcc96] text-black font-medium py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg mt-2"
            >
              {loading ? "Signing up..." : "Sign up with Email"}
            </button>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-gray-200 dark:border-white/10"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 dark:text-white/40 text-sm">Or continue with</span>
            <div className="flex-grow border-t border-gray-200 dark:border-white/10"></div>
          </div>

          <button
            onClick={handleGoogleSignup}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-xl bg-white hover:bg-gray-100 text-black font-medium py-3 px-4 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
              <path d="M1 1h22v22H1z" fill="none" />
            </svg>
            {loading ? "Connecting..." : "Sign up with Google"}
          </button>
          
          <p className="text-center text-sm text-gray-500 dark:text-white/50 mt-4">
            Already have an account?{" "}
            <Link href="/login" className="text-[#5ce1aa] hover:text-[#4bcc96] dark:hover:text-white transition-colors">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
