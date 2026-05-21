"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AccountPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !user) return <section className="max-w-[1280px] mx-auto px-6 py-20 text-center">Đang tải tài khoản...</section>;

  return (
    <div className="max-w-[1280px] mx-auto px-5 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-widest uppercase">TÀI KHOẢN</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-10">
        <aside className="h-fit">
          <nav className="flex flex-col border border-gray-200 rounded-sm">
            <Link href="/account" className="px-5 py-4 border-b border-gray-200 text-[13px] font-bold uppercase tracking-wider bg-gray-50 text-black">
              Thông tin chung
            </Link>
            <Link href="/account/orders" className="px-5 py-4 border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
              Đơn hàng
            </Link>
            <Link href="/account/addresses" className="px-5 py-4 border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
              Sổ địa chỉ
            </Link>
            <Link href="/account/security" className="px-5 py-4 border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
              Bảo mật
            </Link>
            <Link href="/wishlist" className="px-5 py-4 border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
              Yêu thích
            </Link>
            <button onClick={() => void logout()} className="px-5 py-4 text-left text-[13px] font-semibold uppercase tracking-wider text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors">
              Đăng xuất
            </button>
          </nav>
        </aside>

        <div className="border border-gray-200 p-8 rounded-sm">
          <h2 className="text-sm font-bold tracking-widest uppercase mb-6">Thông tin cá nhân</h2>
          <div className="max-w-md">
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4 border-b border-gray-100">
              <span className="text-[13px] font-semibold text-gray-500 uppercase">Họ tên</span>
              <span className="text-[14px] font-medium text-black">{user.fullName || "-"}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4 border-b border-gray-100">
              <span className="text-[13px] font-semibold text-gray-500 uppercase">Email</span>
              <span className="text-[14px] font-medium text-black">{user.email || "-"}</span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4 border-b border-gray-100">
              <span className="text-[13px] font-semibold text-gray-500 uppercase">Quyền</span>
              <span className="text-[14px] font-medium text-black">{(user.roles || []).join(", ") || "Customer"}</span>
            </div>
          </div>
          
          <button className="mt-8 border border-black text-black px-6 py-3 text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors rounded-sm">
            Cập nhật thông tin
          </button>
        </div>
      </div>
    </div>
  );
}
