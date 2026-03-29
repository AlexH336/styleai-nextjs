import { cn } from "@/lib/utils";

export default function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "shrink-0 w-64 h-[420px] flex flex-col bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden",
        className
      )}
    >
      {/* Image placeholder */}
      <div className="w-full h-40 bg-gray-200 dark:bg-slate-700 animate-pulse shrink-0" />

      {/* Content */}
      <div className="p-3 flex flex-col grow gap-2">
        {/* Title lines */}
        <div className="space-y-1.5">
          <div className="h-3.5 bg-gray-200 dark:bg-slate-700 rounded animate-pulse w-full" />
          <div className="h-3.5 bg-gray-200 dark:bg-slate-700 rounded animate-pulse w-4/5" />
        </div>

        {/* Price + merchant */}
        <div className="flex items-center justify-between mt-1">
          <div className="h-5 w-16 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3.5 w-20 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 bg-gray-200 dark:bg-slate-700 rounded-full animate-pulse" />
          <div className="h-3.5 w-24 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
        </div>

        {/* Shipping */}
        <div className="flex items-center gap-1.5">
          <div className="h-3.5 w-3.5 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="h-3.5 w-32 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
        </div>

        {/* Spacer */}
        <div className="grow" />

        {/* Button placeholder */}
        <div className="h-9 w-full bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse mt-2" />
      </div>
    </div>
  );
}
