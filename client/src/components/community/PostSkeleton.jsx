export default function PostSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex gap-4">
            <div className="skeleton h-16 w-10 shrink-0" />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="skeleton h-3 w-1/3" />
              <div className="skeleton h-5 w-3/4" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
