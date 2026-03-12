export default function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-blush-200 border-t-blush-500 rounded-full animate-spin" />
        <p className="text-sm text-gray-400 font-medium tracking-wide">Loading…</p>
      </div>
    </div>
  );
}
