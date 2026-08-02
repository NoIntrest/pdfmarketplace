export default function HomeLoading() {
  return (
    <main className="min-h-screen bg-[#fafafa] dark:bg-[#050505] text-gray-900 dark:text-white transition-colors">
      {/* Navbar skeleton */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[72px] bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/10" />

      <div className="mx-auto flex max-w-[1500px] pt-[135px] flex-col">
        {/* Hero skeleton */}
        <section className="px-5 sm:px-8 lg:px-10 mt-6">
          <div className="animate-pulse w-full rounded-[24px] bg-gray-200 dark:bg-white/5 h-[380px] md:h-[450px]" />
        </section>

        {/* Library skeleton */}
        <section className="px-5 py-6 sm:px-8 lg:px-10 mt-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="animate-pulse h-8 w-48 bg-gray-200 dark:bg-white/5 rounded-lg" />
            <div className="animate-pulse h-10 w-36 bg-gray-200 dark:bg-white/5 rounded-full" />
            <div className="animate-pulse h-10 w-28 bg-gray-200 dark:bg-white/5 rounded-full" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse rounded-[20px] bg-gray-200 dark:bg-white/5 h-[320px]" />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
