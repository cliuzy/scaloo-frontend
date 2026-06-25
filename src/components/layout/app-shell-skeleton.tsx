import { Skeleton } from '#/components/ui/skeleton'

export default function AppShellSkeleton() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside
        aria-hidden
        className="hidden h-full shrink-0 flex-col bg-[var(--sidebar-bg)] md:flex md:w-14 lg:w-60"
      >
        <div className="flex h-14 items-center gap-3 px-4">
          <Skeleton className="size-8 rounded-md bg-white/10" />
          <Skeleton className="hidden h-4 w-20 rounded bg-white/10 lg:block" />
        </div>
        <div className="flex flex-1 flex-col gap-2 px-3 py-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-8 w-full rounded-md bg-white/8 motion-safe:animate-pulse"
              style={{ animationDelay: `${i * 60}ms` }}
            />
          ))}
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-3 md:px-6">
          <Skeleton className="h-4 w-28 rounded" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-md" />
            <Skeleton className="size-8 rounded-full" />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6">
          <Skeleton className="h-7 w-40 rounded" />
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-32 rounded-lg" />
            <Skeleton className="h-32 rounded-lg" />
          </div>
        </main>
      </div>
    </div>
  )
}
