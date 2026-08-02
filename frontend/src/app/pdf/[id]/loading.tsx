export default function PdfDetailLoading() {
  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors">
      <div className="fixed top-0 left-0 right-0 z-50 h-[72px] bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10" />
      <div className="mx-auto max-w-5xl pt-[140px] px-6">
        <div className="animate-pulse h-6 w-20 bg-gray-200 dark:bg-white/5 rounded mb-8" />
        <div className="flex flex-col md:flex-row gap-10">
          <div className="animate-pulse w-full md:w-[320px] h-[420px] bg-gray-200 dark:bg-white/5 rounded-2xl shrink-0" />
          <div className="flex-1 space-y-4">
            <div className="animate-pulse h-10 w-3/4 bg-gray-200 dark:bg-white/5 rounded-lg" />
            <div className="animate-pulse h-6 w-24 bg-gray-200 dark:bg-white/5 rounded-full" />
            <div className="animate-pulse h-4 w-full bg-gray-200 dark:bg-white/5 rounded mt-6" />
            <div className="animate-pulse h-4 w-5/6 bg-gray-200 dark:bg-white/5 rounded" />
            <div className="animate-pulse h-4 w-2/3 bg-gray-200 dark:bg-white/5 rounded" />
            <div className="animate-pulse h-12 w-40 bg-gray-200 dark:bg-white/5 rounded-xl mt-8" />
          </div>
        </div>
      </div>
    </main>
  );
}
