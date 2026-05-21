import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[50vh] grid place-items-center px-6">
      <div className="text-center">
        <h1 className="text-4xl font-black tracking-wider mb-2">404</h1>
        <p className="text-gray-600 mb-5">Không tìm thấy trang bạn yêu cầu.</p>
        <Link href="/" className="rounded-lg bg-black px-5 py-2 text-white text-sm uppercase tracking-wide">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
