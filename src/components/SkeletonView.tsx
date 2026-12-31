import React from 'react';

export const SkeletonView: React.FC = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-32 rounded-xl skeleton-shimmer" />
          <div className="h-3.5 w-48 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-9 w-9 rounded-full skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 sm:col-span-7 h-36 rounded-3xl skeleton-shimmer" />
        <div className="col-span-12 sm:col-span-5 grid grid-cols-2 gap-3">
          <div className="h-[66px] rounded-2xl skeleton-shimmer" />
          <div className="h-[66px] rounded-2xl skeleton-shimmer" />
          <div className="h-[66px] rounded-2xl skeleton-shimmer" />
          <div className="h-[66px] rounded-2xl skeleton-shimmer" />
        </div>
      </div>

      <div className="flex gap-2 overflow-hidden pt-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-14 w-12 shrink-0 rounded-2xl skeleton-shimmer" />
        ))}
      </div>

      <div className="space-y-2.5 pt-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[88px] rounded-3xl skeleton-shimmer" />
        ))}
      </div>
    </div>
  );
};
