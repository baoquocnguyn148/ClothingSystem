"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Truck } from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

type OrderItem = {
  id: number;
  productId?: number;
  productName?: string;
  productImage?: string;
  size?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
  subtotal?: number;
};

type Order = {
  id: number;
  orderCode?: string;
  customerName?: string;
  phone?: string;
  address?: string;
  note?: string;
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  subTotal?: number;
  discountAmount?: number;
  totalAmount?: number;
  createdAt?: string;
  items?: OrderItem[];
};

const transitions = [
  { value: "Processing", label: "Đang xử lý" },
  { value: "Shipped", label: "Đang giao" },
  { value: "Completed", label: "Hoàn thành" },
  { value: "Cancelled", label: "Đã hủy" },
];

function absoluteImage(url?: string) {
  if (!url) return "/placeholder-product.jpg";
  if (url.startsWith("http")) return url;
  return url;
}

function labelStatus(status?: string) {
  return transitions.find((item) => item.value === status)?.label ?? status ?? "Đang xử lý";
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get(`/admin/orders/${id}`);
        setOrder(unwrap<Order>(res.data));
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Không tải được chi tiết đơn hàng."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  const updateStatus = async (status: string) => {
    if (!order) return;
    setSaving(true);
    try {
      const res = await apiClient.patch(`/admin/orders/${order.id}/status`, null, { params: { status } });
      setOrder(unwrap<Order>(res.data));
      toast.success("Đã cập nhật trạng thái đơn hàng.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Cập nhật trạng thái thất bại."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="space-y-5">
        <div className="h-10 w-56 animate-pulse bg-slate-200" />
        <div className="h-48 animate-pulse bg-slate-100" />
        <div className="h-72 animate-pulse bg-slate-100" />
      </section>
    );
  }

  if (!order) {
    return (
      <section className="border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm text-slate-500">Không tìm thấy đơn hàng.</p>
        <Link href="/admin/orders" className="mt-4 inline-flex font-bold underline">
          Quay lại danh sách
        </Link>
      </section>
    );
  }

  return (
    <section>
      <Link href="/admin/orders" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Orders
      </Link>

      <div className="mb-6 flex flex-col gap-4 border border-slate-200 bg-white p-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Order detail</p>
          <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">{order.orderCode || `#${order.id}`}</h1>
          <p className="mt-1 text-sm text-slate-500">{order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "-"}</p>
        </div>
        <div className="min-w-[260px]">
          <label className="mb-2 block text-[11px] font-black uppercase tracking-widest text-slate-500">Trạng thái vận chuyển</label>
          <select
            value={order.status ?? "Processing"}
            onChange={(event) => void updateStatus(event.target.value)}
            disabled={saving}
            className="w-full border border-slate-300 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-slate-950 disabled:opacity-60"
          >
            {transitions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Truck size={14} /> Hiện tại: {labelStatus(order.status)}
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <article className="border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-slate-950">Thông tin giao hàng</h2>
          <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            <p><span className="font-bold text-slate-950">Khách hàng:</span> {order.customerName || "-"}</p>
            <p><span className="font-bold text-slate-950">Điện thoại:</span> {order.phone || "-"}</p>
            <p className="sm:col-span-2"><span className="font-bold text-slate-950">Địa chỉ:</span> {order.address || "-"}</p>
            {order.note && <p className="sm:col-span-2"><span className="font-bold text-slate-950">Ghi chú:</span> {order.note}</p>}
          </div>
        </article>

        <article className="border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-slate-950">Thanh toán</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Phương thức</span><span className="font-bold">{order.paymentMethod || "-"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Trạng thái</span><span className="font-bold">{order.paymentStatus || "-"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Tạm tính</span><span className="font-bold">{(order.subTotal ?? 0).toLocaleString("vi-VN")} đ</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Giảm giá</span><span className="font-bold">{(order.discountAmount ?? 0).toLocaleString("vi-VN")} đ</span></div>
            <div className="border-t border-slate-100 pt-3 flex justify-between text-base"><span className="font-black">Tổng</span><span className="font-black">{(order.totalAmount ?? 0).toLocaleString("vi-VN")} đ</span></div>
          </div>
        </article>
      </div>

      <section className="border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-950">Sản phẩm</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {(order.items ?? []).length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Đơn hàng chưa có sản phẩm.</p>
          ) : (
            order.items?.map((item) => (
              <div key={item.id} className="flex gap-4 p-6">
                <div className="h-24 w-20 flex-shrink-0 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={absoluteImage(item.productImage)} alt={item.productName || "Product"} className="h-full w-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-950">{item.productName || "Sản phẩm"}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {item.color || "-"} / {item.size || "-"} / SL: {item.quantity}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">Giá lúc mua: <span className="font-bold text-slate-950">{item.unitPrice.toLocaleString("vi-VN")} đ</span></p>
                </div>
                <p className="text-right font-black text-slate-950">{(item.subtotal ?? item.unitPrice * item.quantity).toLocaleString("vi-VN")} đ</p>
              </div>
            ))
          )}
        </div>
      </section>
    </section>
  );
}
