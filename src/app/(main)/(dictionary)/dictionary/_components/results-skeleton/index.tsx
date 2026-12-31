export function ResultsSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Searching the dictionary…</span>
      <div
        aria-hidden="true"
        className="mx-auto my-6 h-6 w-40 rounded-full bg-neutral-800 motion-safe:animate-pulse"
      />
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="grid gap-6 rounded-3xl border border-neutral-700 p-6 motion-safe:animate-pulse md:grid-cols-2"
        >
          <div className="space-y-3">
            <div className="h-12 w-28 rounded-lg bg-neutral-800" />
            <div className="h-4 w-44 rounded-full bg-neutral-800" />
            <div className="h-4 w-32 rounded-full bg-neutral-800" />
          </div>
          <div className="flex gap-3 md:items-center md:justify-center md:border-l md:border-neutral-700">
            <div className="size-16 rounded-xl bg-neutral-800" />
            <div className="size-16 rounded-xl bg-neutral-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
