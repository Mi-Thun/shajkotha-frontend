export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="font-display text-5xl text-blush-400">404</h1>
      <p className="text-gray-500">Page not found.</p>
      <a href="/" className="btn-primary">Go Home</a>
    </div>
  );
}
