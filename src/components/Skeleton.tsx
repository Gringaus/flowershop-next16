export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = '1rem',
  className = '',
}: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-paper via-sage/20 to-paper rounded ${className}`}
      style={{
        width,
        height,
      }}
    />
  );
}

export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden rounded-xl2 space-y-4 p-4">
      {/* Image skeleton */}
      <Skeleton height="200px" className="rounded-lg" />

      {/* Title skeleton */}
      <div className="space-y-2">
        <Skeleton height="1.25rem" width="80%" />
        <Skeleton height="1rem" width="60%" />
      </div>

      {/* Price skeleton */}
      <div className="flex gap-2">
        <Skeleton height="1.5rem" width="40%" />
        <Skeleton height="1.5rem" width="25%" />
      </div>

      {/* Button skeleton */}
      <Skeleton height="2.5rem" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}
