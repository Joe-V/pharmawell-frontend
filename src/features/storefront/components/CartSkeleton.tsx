function SkeletonBlock({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-muted/60 ${className}`} />
}

export function CartSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading shopping cart"
      className="mx-auto grid max-w-[1600px] grid-cols-1 gap-7 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:px-10"
    >
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
        <div className="flex items-center justify-between border-b border-border pb-5">
          <SkeletonBlock className="h-7 w-40" />
          <SkeletonBlock className="h-9 w-28" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
              <SkeletonBlock className="h-20 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/3" />
                <SkeletonBlock className="h-3 w-1/3" />
                <SkeletonBlock className="h-5 w-24" />
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <SkeletonBlock className="h-9 w-28 rounded-xl" />
                <SkeletonBlock className="h-8 w-8 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <aside className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <SkeletonBlock className="h-6 w-40" />
        <div className="mt-6 space-y-4">
          <div className="flex justify-between"><SkeletonBlock className="h-4 w-24" /><SkeletonBlock className="h-4 w-20" /></div>
          <div className="flex justify-between"><SkeletonBlock className="h-4 w-32" /><SkeletonBlock className="h-4 w-20" /></div>
          <div className="flex justify-between border-t border-border pt-4"><SkeletonBlock className="h-6 w-16" /><SkeletonBlock className="h-6 w-24" /></div>
        </div>
        <SkeletonBlock className="mt-6 h-12 w-full rounded-xl" />
      </aside>
      <span className="sr-only">Loading your cart. Please wait.</span>
    </section>
  )
}
