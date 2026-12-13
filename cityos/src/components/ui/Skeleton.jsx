// Reusable Skeleton Loading components (dark & light mode supported)

export const SkeletonBlock = ({ className = '', darkMode = true }) => (
  <div
    className={`animate-pulse rounded-lg ${
      darkMode ? 'bg-white/10' : 'bg-gray-200'
    } ${className}`}
  />
);

export const CardSkeleton = ({ darkMode = true }) => {
  const cardBg = darkMode
    ? 'bg-[#1A2235] border-[#2A3441]'
    : 'bg-white border-gray-200';

  return (
    <div className={`${cardBg} p-6 rounded-xl border shadow-lg space-y-3`}>
      <SkeletonBlock darkMode={darkMode} className="h-3 w-24" />
      <SkeletonBlock darkMode={darkMode} className="h-8 w-32" />
    </div>
  );
};

// Full-page fallback used by React.Suspense while lazy-loaded route chunks load
export const PageSkeleton = ({ darkMode = true }) => {
  const cardBg = darkMode
    ? 'bg-[#1A2235] border-[#2A3441]'
    : 'bg-white border-gray-200';

  return (
    <div className="space-y-8">
      {/* Header skeleton */}
      <div className="space-y-2">
        <SkeletonBlock darkMode={darkMode} className="h-8 w-56" />
        <SkeletonBlock darkMode={darkMode} className="h-4 w-80" />
      </div>

      {/* Stats row skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CardSkeleton darkMode={darkMode} />
        <CardSkeleton darkMode={darkMode} />
        <CardSkeleton darkMode={darkMode} />
      </div>

      {/* Main panel skeleton */}
      <div className={`${cardBg} p-6 rounded-xl border shadow-lg space-y-4`}>
        <SkeletonBlock darkMode={darkMode} className="h-6 w-48" />
        <SkeletonBlock darkMode={darkMode} className="h-64 w-full" />
      </div>
    </div>
  );
};
