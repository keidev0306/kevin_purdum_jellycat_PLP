export default function Loading() {
  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-warm-peach/30 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 animate-pulse rounded-full bg-warm-peach/40" />
              <div className="h-6 w-20 animate-pulse rounded bg-cream-dark" />
            </div>
            <div className="h-4 w-32 animate-pulse rounded bg-cream-dark" />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="h-9 w-36 animate-pulse rounded-lg bg-cream-dark" />
          <div className="mt-2 h-4 w-24 animate-pulse rounded bg-cream-dark/60" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-warm-brown/[0.04]"
            >
              <div className="aspect-[4/5] w-full animate-pulse bg-cream-dark" />
              <div className="flex flex-col gap-3 p-4">
                <div className="flex justify-between">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-cream-dark" />
                  <div className="h-4 w-1/5 animate-pulse rounded bg-cream-dark" />
                </div>
                <div className="h-3 w-1/3 animate-pulse rounded bg-cream-dark/60" />
                <div className="flex gap-2 border-t border-cream-dark pt-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <div
                      key={j}
                      className="h-7 w-7 animate-pulse rounded-full bg-cream-dark"
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
