import { Skeleton } from '#/components/ui/skeleton'

export function HomePageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading jobs"
      className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8"
    >
      <section className="flex flex-col items-center gap-4">
        <Skeleton className="h-6 w-40 motion-reduce:animate-none" />
        <Skeleton className="h-10 w-full max-w-xl motion-reduce:animate-none" />
        <Skeleton className="h-6 w-full max-w-lg motion-reduce:animate-none" />
        <Skeleton className="mt-3 h-16 w-full max-w-4xl motion-reduce:animate-none" />
      </section>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <Skeleton className="h-[26rem] motion-reduce:animate-none" />
        <section className="flex flex-col gap-4">
          <Skeleton className="h-8 w-52 motion-reduce:animate-none" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: 10 }, (_, index) => (
              <div
                key={index}
                className="flex min-h-64 flex-col gap-4 rounded-xl border bg-card p-5"
              >
                <Skeleton className="h-4 w-36 motion-reduce:animate-none" />
                <Skeleton className="h-7 w-3/4 motion-reduce:animate-none" />
                <Skeleton className="h-4 w-1/2 motion-reduce:animate-none" />
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Skeleton className="h-10 motion-reduce:animate-none" />
                  <Skeleton className="h-10 motion-reduce:animate-none" />
                  <Skeleton className="h-10 motion-reduce:animate-none" />
                  <Skeleton className="h-10 motion-reduce:animate-none" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
