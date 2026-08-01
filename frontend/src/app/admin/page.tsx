"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../context/supabaseClient";
import Link from "next/link";

type Category = {
  id: number;
  name: string;
  slug: string;
};

export default function AdminPage() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [isLoadingCats, setIsLoadingCats] = useState(true);
  const [stats, setStats] = useState<any>(null);

  // Category Form State
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catLoading, setCatLoading] = useState(false);
  const [catMessage, setCatMessage] = useState("");

  // PDF Form State
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfDesc, setPdfDesc] = useState("");
  const [pdfPrice, setPdfPrice] = useState("0.00");
  const [pdfCatId, setPdfCatId] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfThumb, setPdfThumb] = useState<File | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState("");

  // Edit PDF State
  const [editingPdf, setEditingPdf] = useState<any>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("0.00");
  const [editCatId, setEditCatId] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [editMessage, setEditMessage] = useState("");

  const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";

  useEffect(() => {
    if (!loading && (!user || user.role?.toLowerCase() !== "admin")) {
      router.push("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const fetchPromises: Promise<any>[] = [
          fetch(`${API_BASE_URL}/pdfs/categories`),
          fetch(`${API_BASE_URL}/pdfs/`)
        ];
        
        if (token) {
          fetchPromises.push(
            fetch(`${API_BASE_URL}/admin/stats`, {
              headers: { "Authorization": `Bearer ${token}` }
            })
          );
        }

        const [catsRes, pdfsRes, statsRes] = await Promise.all(fetchPromises);
        
        if (catsRes?.ok) {
          setCategories(await catsRes.json());
        }
        if (pdfsRes?.ok) {
          setPdfs(await pdfsRes.json());
        }
        if (statsRes?.ok) {
          setStats(await statsRes.json());
        }
      } catch (e) {
        console.error("Failed to fetch data", e);
      } finally {
        setIsLoadingCats(false);
      }
    };
    
    if (!loading) {
      fetchData();
    }
  }, [API_BASE_URL, token, loading]);

  if (loading || !user || user.role?.toLowerCase() !== "admin") {
    return <div className="min-h-screen flex items-center justify-center pt-24 text-gray-500 font-medium">Loading...</div>;
  }

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatLoading(true);
    setCatMessage("");

    try {
      const res = await fetch(`${API_BASE_URL}/pdfs/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: catName,
          slug: catSlug,
          description: catDesc || null
        })
      });

      if (res.ok) {
        setCatMessage("Category created successfully!");
        setCatName("");
        setCatSlug("");
        setCatDesc("");
        // refresh categories
        const newCat = await res.json();
        setCategories([...categories, newCat]);
      } else {
        const err = await res.json();
        setCatMessage(`Error: ${err.detail || "Failed to create category"}`);
      }
    } catch (e) {
      setCatMessage("An error occurred");
    } finally {
      setCatLoading(false);
    }
  };

  const handleUploadPDF = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile || !pdfCatId) {
      setPdfMessage("Please select a file and a category.");
      return;
    }

    setPdfLoading(true);
    setPdfMessage("");

    try {
      const pdfExt = pdfFile.name.split('.').pop();
      const pdfPath = `${crypto.randomUUID()}.${pdfExt}`;
      const { data: pdfData, error: pdfError } = await supabase.storage
        .from('pdfs')
        .upload(pdfPath, pdfFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (pdfError) throw new Error(`PDF Upload failed: ${pdfError.message}`);

      let coverImageUrl = "";
      if (pdfThumb) {
        const thumbExt = pdfThumb.name.split('.').pop();
        const thumbPath = `${crypto.randomUUID()}.${thumbExt}`;
        const { data: thumbData, error: thumbError } = await supabase.storage
          .from('covers')
          .upload(thumbPath, pdfThumb, {
            cacheControl: '3600',
            upsert: false
          });
        
        if (!thumbError) {
          const { data: publicUrlData } = supabase.storage.from('covers').getPublicUrl(thumbPath);
          coverImageUrl = publicUrlData.publicUrl;
        }
      }

      const payload = {
        title: pdfTitle,
        description: pdfDesc || null,
        price: parseFloat(pdfPrice) || 0,
        categoryId: pdfCatId,
        storagePath: pdfPath,
        coverImageUrl: coverImageUrl || null
      };

      const res = await fetch(`${API_BASE_URL}/pdfs/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setPdfMessage("PDF uploaded successfully!");
        setPdfTitle("");
        setPdfDesc("");
        setPdfPrice("0.00");
        setPdfFile(null);
        setPdfThumb(null);
      } else {
        const err = await res.json();
        const errorMessage = Array.isArray(err.detail) 
          ? err.detail.map((d: any) => d.msg).join(", ") 
          : (err.detail || "Failed to upload PDF");
        setPdfMessage(`Error: ${errorMessage}`);
      }
    } catch (e: any) {
      console.error("Upload error:", e);
      setPdfMessage(e.message || "An error occurred during upload");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleDeletePDF = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this PDF? This will also remove it from past buyers' libraries!")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/pdfs/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        setPdfs(pdfs.filter(p => p.id !== id));
      } else {
        alert("Failed to delete PDF");
      }
    } catch (e) {
      alert("Error occurred while deleting PDF");
    }
  };

  const handleEditClick = (pdf: any) => {
    setEditingPdf(pdf);
    setEditTitle(pdf.title);
    setEditDesc(pdf.description || "");
    setEditPrice(pdf.price.toString());
    setEditCatId(pdf.categoryId);
    setEditMessage("");
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditMessage("");
    setEditLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/pdfs/${editingPdf.id}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDesc,
          price: parseFloat(editPrice),
          categoryId: editCatId
        })
      });

      if (res.ok) {
        const updatedPdf = await res.json();
        setPdfs(pdfs.map(p => p.id === updatedPdf.id ? updatedPdf : p));
        setEditingPdf(null);
      } else {
        const err = await res.json();
        setEditMessage(err.detail || "Failed to update PDF");
      }
    } catch (e) {
      setEditMessage("An error occurred during update");
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors py-32 px-6 relative overflow-hidden">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-[12px] uppercase tracking-[0.16em] text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M19 12H5"></path>
              <path d="M12 19l-7-7 7-7"></path>
            </svg>
            Back to Home
          </Link>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-white/60 font-medium text-lg mb-8 max-w-2xl">
          Manage your marketplace. Create categories, upload new high-fidelity PDFs, and monitor sales.
        </p>

        {/* Analytics Dashboard */}
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-500 dark:text-white/50">Total Income (Today)</p>
                <div className="w-8 h-8 rounded-full bg-[#5ce1aa]/10 flex items-center justify-center">
                  <svg className="w-4 h-4 text-[#2ba374]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats ? `₹${stats.totalIncomeToday.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : "..."}
              </h3>
            </div>
            
            <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-500 dark:text-white/50">Total Income (This Month)</p>
                <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats ? `₹${stats.totalIncomeThisMonth.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : "..."}
              </h3>
            </div>

            <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-500 dark:text-white/50">Total Income (All Time)</p>
                <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-500 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                  </svg>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats ? `₹${stats.totalIncomeAllTime.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : "..."}
              </h3>
            </div>

            <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-500 dark:text-white/50">Total PDFs Sold</p>
                <div className="w-8 h-8 rounded-full bg-yellow-50 dark:bg-yellow-900/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {stats ? stats.totalPdfsSold.toLocaleString() : "..."}
              </h3>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Category Section */}
          <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 shadow-sm p-8 rounded-[24px]">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Create Category</h2>
            {catMessage && (
              <div className={`p-4 rounded-xl mb-6 text-sm font-semibold ${catMessage.includes("Error") ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-[#5ce1aa]/10 text-[#2ba374] border border-[#5ce1aa]/30'}`}>
                {catMessage}
              </div>
            )}
            <form onSubmit={handleCreateCategory} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Category Name</label>
                <input 
                  type="text" 
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                  }}
                  className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium placeholder-gray-400 dark:placeholder-white/40 focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors"
                  placeholder="e.g. System Design"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Slug</label>
                <input 
                  type="text" 
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium placeholder-gray-400 dark:placeholder-white/40 focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors"
                  placeholder="e.g. system-design"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Description (Optional)</label>
                <textarea 
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium placeholder-gray-400 dark:placeholder-white/40 focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors min-h-[100px]"
                  placeholder="Brief description of the category..."
                />
              </div>
              <button 
                type="submit" 
                disabled={catLoading}
                className="w-full rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-bold py-3.5 px-4 hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 shadow-md"
              >
                {catLoading ? "Creating..." : "Create Category"}
              </button>
            </form>
          </div>

          {/* PDF Upload Section */}
          <div className="bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 shadow-sm p-8 rounded-[24px]">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Upload PDF</h2>
            {pdfMessage && (
              <div className={`p-4 rounded-xl mb-6 text-sm font-semibold ${pdfMessage.includes("Error") ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-[#5ce1aa]/10 text-[#2ba374] border border-[#5ce1aa]/30'}`}>
                {pdfMessage}
              </div>
            )}
            <form onSubmit={handleUploadPDF} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Title</label>
                <input 
                  type="text" 
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium placeholder-gray-400 dark:placeholder-white/40 focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors"
                  placeholder="e.g. Advanced Kubernetes Networking"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Category</label>
                  <select
                    value={pdfCatId}
                    onChange={(e) => setPdfCatId(e.target.value)}
                    className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors"
                    required
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Price (₹)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    value={pdfPrice}
                    onChange={(e) => setPdfPrice(e.target.value)}
                    className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Description</label>
                <textarea 
                  value={pdfDesc}
                  onChange={(e) => setPdfDesc(e.target.value)}
                  className="w-full bg-white dark:bg-[#111111] border-2 border-gray-300 dark:border-white/20 rounded-xl px-4 py-3 text-gray-900 dark:text-white font-medium placeholder-gray-400 dark:placeholder-white/40 focus:outline-none focus:border-gray-500 dark:focus:border-white/40 transition-colors min-h-[80px]"
                  placeholder="What is this document about?"
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-4 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-xl bg-gray-50 dark:bg-[#111111]">
                  <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">PDF File *</label>
                  <input 
                    type="file" 
                    accept=".pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="w-full text-sm text-gray-600 dark:text-white/60 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-gray-200 dark:file:bg-white/10 file:text-gray-900 dark:file:text-white hover:file:bg-gray-300 dark:hover:file:bg-white/20 cursor-pointer"
                    required
                  />
                </div>
                
                <div className="p-4 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-xl bg-gray-50 dark:bg-[#111111]">
                  <label className="block text-sm font-bold text-gray-700 dark:text-white/80 mb-2">Thumbnail Image (Optional)</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setPdfThumb(e.target.files?.[0] || null)}
                    className="w-full text-sm text-gray-600 dark:text-white/60 font-medium file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-gray-200 dark:file:bg-white/10 file:text-gray-900 dark:file:text-white hover:file:bg-gray-300 dark:hover:file:bg-white/20 cursor-pointer"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={pdfLoading || isLoadingCats}
                className="w-full rounded-xl bg-[#5ce1aa] text-white font-bold py-3.5 px-4 hover:bg-[#4bcc96] transition-colors disabled:opacity-50 mt-2 shadow-md"
              >
                {pdfLoading ? "Uploading..." : "Upload PDF"}
              </button>
            </form>
          </div>

        </div>

        {/* Manage PDFs Section */}
        <div className="mt-8 bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 shadow-sm p-8 rounded-[24px]">
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Manage PDFs</h2>
          {pdfs.length === 0 ? (
            <p className="text-gray-500 dark:text-white/50 font-medium">No PDFs uploaded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 font-bold text-xs uppercase tracking-wider">
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pdfs.map((pdf) => (
                    <tr key={pdf.id} className="border-b border-gray-100 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors group">
                      <td className="py-4 px-4 text-gray-900 dark:text-white font-bold">{pdf.title}</td>
                      <td className="py-4 px-4 text-gray-600 dark:text-white/60 font-semibold">₹{pdf.price.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                      <td className="py-4 px-4">
                        <span className="bg-[#5ce1aa]/10 text-[#2ba374] border border-[#5ce1aa]/20 px-2 py-1 rounded text-[11px] uppercase tracking-wide font-bold">{pdf.status}</span>
                      </td>
                      <td className="py-4 px-4 text-right flex justify-end space-x-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditClick(pdf)}
                          className="text-blue-500 hover:text-blue-700 font-bold text-[12px] uppercase tracking-wider px-3 py-1.5 rounded bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeletePDF(pdf.id)}
                          className="text-red-500 hover:text-red-700 font-bold text-[12px] uppercase tracking-wider px-3 py-1.5 rounded bg-red-50 hover:bg-red-100 transition-colors border border-red-200"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit PDF Modal */}
      {editingPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0a0a0a] rounded-[24px] p-8 w-full max-w-md border border-gray-200 dark:border-white/10 shadow-xl">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Edit PDF</h2>
            
            {editMessage && (
              <div className="mb-6 p-4 rounded bg-red-50 text-red-600 text-sm font-medium">
                {editMessage}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] focus:border-transparent transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">Category</label>
                  <select
                    value={editCatId}
                    onChange={(e) => setEditCatId(e.target.value)}
                    className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] focus:border-transparent transition-all"
                    required
                  >
                    <option value="">Select</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5ce1aa] focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingPdf(null)}
                  className="flex-1 px-4 py-3 rounded-lg font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 px-4 py-3 rounded-lg font-bold text-[#0a0a0a] bg-[#5ce1aa] hover:bg-[#4bc28f] transition-colors disabled:opacity-50"
                >
                  {editLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
