"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

type OrderRow = {
  id: number;
  orderCode?: string;
  customerName?: string;
  phone?: string;
  status?: string;
  totalAmount?: number;
  createdAt?: string;
};

function statusLabel(status?: string) {
  const map: Record<string, string> = {
    Pending: "Chờ xác nhận",
    Confirmed: "Đã xác nhận",
    Processing: "Đang xử lý",
    Shipped: "Đang giao",
    Completed: "Hoàn thành",
    Cancelled: "Đã hủy",
    Returned: "Hoàn trả",
  };
  return map[status ?? ""] ?? status ?? "Đang xử lý";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get("/admin/orders");
        setOrders(unwrap<OrderRow[]>(res.data) ?? []);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Không tải được danh sách đơn hàng."));
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <section>
      <div className="mb-6">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">{orders.length} đơn hàng</p>
        <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">Orders</h1>
      </div>

      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Order ID</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Customer</th>
              <th className="px-6 py-4 text-center text-[11px] font-black uppercase tracking-widest text-slate-500">Status</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Total</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Date</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td colSpan={6} className="px-6 py-4">
                    <div className="h-12 animate-pulse bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                  Không tìm thấy đơn hàng.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <Link href={`/admin/orders/${order.id}`} className="text-sm font-bold text-slate-950 hover:underline">
                      {order.orderCode || `#${order.id}`}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-950">{order.customerName || "Guest"}</p>
                    <p className="text-[11px] font-medium text-slate-400">{order.phone || "No phone"}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-block bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-700">
                      {statusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-bold text-slate-950">{(order.totalAmount ?? 0).toLocaleString("vi-VN")} đ</td>
                  <td className="px-6 py-4 text-right text-sm text-slate-500">{order.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "-"}</td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/admin/orders/${order.id}`} className="inline-flex border border-slate-300 p-2 text-slate-600 hover:border-slate-950 hover:text-slate-950" aria-label="Xem chi tiết">
                      <Eye size={16} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
