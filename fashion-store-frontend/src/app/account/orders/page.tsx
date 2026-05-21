"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getOrders } from "@/lib/api";
import { useAuth } from "@/features/auth/auth-context";
import { useRouter } from "next/navigation";

type Order = { id: number; orderCode: string; status: string; totalAmount: number; createdAt: string };

export default function AccountOrdersPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      getOrders<Order[]>()
        .then((res) => setOrders(res ?? []))
        .catch(() => {})
        .finally(() => setLoadingOrders(false));
    }
  }, [isAuthenticated]);

  if (isLoading || !user) return <section className="max-w-[1280px] mx-auto px-6 py-20 text-center">Đang tải tài khoản...</section>;

  return (
    <div className="max-w-[1280px] mx-auto px-5 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-widest uppercase text-black">TÀI KHOẢN</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-10">
        <aside className="h-fit">
          <nav className="flex flex-col border border-gray-200 rounded-sm">
            <Link href="/account" className="px-5 py-4 border-b border-gray-200 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
              Thông tin chung
            </Link>
            <Link href="/account/orders" className="px-5 py-4 border-b border-gray-200 text-[13px] font-bold uppercase tracking-wider bg-gray-50 text-black">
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
          <h2 className="text-sm font-bold tracking-widest uppercase mb-6">Lịch sử đơn hàng</h2>
          
          {loadingOrders ? (
            <div className="text-center py-10 text-gray-500 text-sm">Đang tải danh sách đơn hàng...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-gray-200">
              <p className="text-gray-500 text-sm mb-4">Bạn chưa có đơn hàng nào.</p>
              <Link href="/products" className="text-xs font-bold uppercase tracking-widest underline hover:text-gray-600">Mua sắm ngay</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="py-4 text-[11px] font-black tracking-widest uppercase text-gray-500">Mã đơn hàng</th>
                    <th className="py-4 text-[11px] font-black tracking-widest uppercase text-gray-500">Ngày đặt</th>
                    <th className="py-4 text-[11px] font-black tracking-widest uppercase text-gray-500 text-center">Trạng thái</th>
                    <th className="py-4 text-[11px] font-black tracking-widest uppercase text-gray-500 text-right">Tổng tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-5">
                        <Link href={`/account/orders/${order.id}`} className="text-sm font-bold text-black hover:underline">
                          {order.orderCode || `#${order.id}`}
                        </Link>
                      </td>
                      <td className="py-5 text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                      </td>
                      <td className="py-5 text-center">
                        <span className={`inline-block px-3 py-1 text-[10px] font-black tracking-widest uppercase rounded-full ${
                          order.status?.toLowerCase() === 'delivered' ? 'bg-green-50 text-green-700' :
                          order.status?.toLowerCase() === 'pending' ? 'bg-amber-50 text-amber-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {order.status || 'Đang xử lý'}
                        </span>
                      </td>
                      <td className="py-5 text-right text-sm font-black text-black">
                        {order.totalAmount?.toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
