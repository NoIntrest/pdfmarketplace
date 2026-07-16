"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Category = {
  id: number;
  name: string;
  slug: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://pdfmarketplace-backend.vercel.app/api/v1";

export default function AdminUploadPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch(`${API_BASE_URL}/pdfs/categories`);
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    }
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await fetch(`${API_BASE_URL}/pdfs/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Upload failed");
      }

      setSuccess(true);
      e.currentTarget.reset();
      
      // Optional: redirect to home after a delay
      setTimeout(() => {
        router.push("/");
      }, 2000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-on-background py-24 px-6 relative overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent rounded-full filter blur-[150px] opacity-20"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent-deep rounded-full filter blur-[150px] opacity-20"></div>

      <div className="w-full max-w-2xl relative z-10">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-semibold text-white drop-shadow-md tracking-tight">Admin Upload</h1>
          <p className="text-muted mt-3">Upload a new premium PDF document to the marketplace.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-[24px] p-8 shadow-2xl flex flex-col gap-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-200 text-sm">
              Document uploaded successfully! Redirecting...
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Title</label>
            <input
              required
              type="text"
              name="title"
              className="w-full glass-strong rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder-white/30 transition-all"
              placeholder="e.g. Advanced Kubernetes Architecture"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Description</label>
            <textarea
              name="description"
              rows={3}
              className="w-full glass-strong rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder-white/30 transition-all"
              placeholder="Enter a brief description of the document..."
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Price (INR)</label>
              <input
                required
                type="number"
                step="0.01"
                name="price"
                className="w-full glass-strong rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/50 placeholder-white/30 transition-all"
                placeholder="e.g. 1999"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Category</label>
              <select
                required
                name="category_id"
                className="w-full glass-strong rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/50 appearance-none bg-transparent transition-all"
              >
                <option value="" disabled className="text-black">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="text-black">
                    {cat.name}
                  </option>
                ))}
                {categories.length === 0 && (
                  <option value="1" className="text-black">Fallback Category (1)</option>
                )}
              </select>
            </div>
          </div>

          <div className="border-t border-white/10 my-2 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">PDF File</label>
              <input
                required
                type="file"
                name="pdf_file"
                accept="application/pdf"
                className="w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Thumbnail (Optional)</label>
              <input
                type="file"
                name="thumbnail_file"
                accept="image/*"
                className="w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 transition-all"
              />
            </div>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-accent hover:bg-accent/90 text-white font-medium py-3 px-4 shadow-[0_0_20px_rgba(129,140,248,0.3)] hover:shadow-[0_0_30px_rgba(129,140,248,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Uploading..." : "Upload Document"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
