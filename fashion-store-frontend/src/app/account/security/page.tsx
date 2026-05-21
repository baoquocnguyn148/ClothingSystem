"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { useAuth } from "@/features/auth/auth-context";

export default function AccountSecurityPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/login");
  }, [isLoading, isAuthenticated, router]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (newPassword.length < 8 || !/\d/.test(newPassword)) {
      toast.error("Mật khẩu mới phải có ít nhất 8 ký tự và chứa số.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post("/auth/change-password", { currentPassword, newPassword });
      toast.success("Đã cập nhật mật khẩu thành công.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Cập nhật mật khẩu thất bại."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !user) return <div className="mx-auto max-w-[1280px] px-6 py-20 text-center">Đang tải...</div>;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-black uppercase tracking-widest text-black">Bảo mật</h1>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-[240px_1fr]">
        <aside className="h-fit">
          <nav className="flex flex-col border border-gray-200">
            <Link href="/account" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Thông tin chung</Link>
            <Link href="/account/orders" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Đơn hàng</Link>
            <Link href="/account/addresses" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Sổ địa chỉ</Link>
            <Link href="/account/security" className="border-b border-gray-200 bg-gray-50 px-5 py-4 text-[13px] font-bold uppercase tracking-wider text-black">Bảo mật</Link>
            <Link href="/wishlist" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Yêu thích</Link>
            <button onClick={() => void logout()} className="px-5 py-4 text-left text-[13px] font-semibold uppercase tracking-wider text-red-500 hover:bg-red-50 hover:text-red-700">Đăng xuất</button>
          </nav>
        </aside>

        <div className="max-w-2xl">
          <section className="border border-gray-200 p-8">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest">Đổi mật khẩu</h2>
            <form onSubmit={submit} className="space-y-6">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-widest">Mật khẩu hiện tại</label>
                <input type="password" className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-widest">Mật khẩu mới</label>
                  <input type="password" className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-widest">Xác nhận mật khẩu</label>
                  <input type="password" className="w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
              </div>
              <button disabled={isSubmitting} className="bg-black px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-gray-800 disabled:opacity-50">
                {isSubmitting ? "Đang xử lý..." : "Cập nhật mật khẩu"}
              </button>
            </form>
          </section>

          <section className="mt-8 border border-slate-200 bg-slate-50 p-6">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-900">Lưu ý bảo mật</h3>
            <p className="text-xs leading-relaxed text-slate-600">Mật khẩu mới cần tối thiểu 8 ký tự và có ít nhất một chữ số. Không chia sẻ mật khẩu hoặc mã đăng nhập với người khác.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
