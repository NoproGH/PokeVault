export default function AppLoading() {
  return (
    <div className="space-y-6 py-2">
      <div className="space-y-2">
        <div className="pv-shimmer h-3 w-32 rounded-full" />
        <div className="pv-shimmer h-8 w-64 rounded-xl" />
      </div>
      <div className="pv-shimmer h-52 rounded-[2rem]" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="pv-shimmer h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="pv-shimmer aspect-[5/7] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
