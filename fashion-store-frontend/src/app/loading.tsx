export default function GlobalLoading() {
  return (
    <div className="min-h-[50vh] grid place-items-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-black/20 border-t-black animate-spin" />
        <p className="text-sm uppercase tracking-widest text-gray-500">Loading...</p>
      </div>
    </div>
  );
}
