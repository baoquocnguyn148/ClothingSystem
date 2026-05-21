"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";
import { useAuth } from "@/features/auth/auth-context";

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
  status?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalAmount?: number;
  subTotal?: number;
  discountAmount?: number;
  createdAt?: string;
  customerName?: string;
  phone?: string;
  address?: string;
  note?: string;
  items?: OrderItem[];
};

function absoluteImage(url?: string) {
  if (!url) return "/placeholder-product.jpg";
  if (url.startsWith("http")) return url;
  return url;
}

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

export default function AccountOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const response = await apiClient.get(`/commerce/orders/${id}`);
        setOrder(unwrap<Order>(response.data));
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Không tải được chi tiết đơn hàng."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-black uppercase tracking-widest text-black">Chi tiết đơn hàng</h1>
        <Link href="/account/orders" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-black">
          <ArrowLeft size={16} /> Quay lại danh sách
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-[240px_1fr]">
        <aside className="h-fit">
          <nav className="flex flex-col border border-gray-200">
            <Link href="/account" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Thông tin chung</Link>
            <Link href="/account/orders" className="border-b border-gray-200 bg-gray-50 px-5 py-4 text-[13px] font-bold uppercase tracking-wider text-black">Đơn hàng</Link>
            <Link href="/account/addresses" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Sổ địa chỉ</Link>
            <Link href="/account/security" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Bảo mật</Link>
            <Link href="/wishlist" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Yêu thích</Link>
            <button onClick={() => void logout()} className="px-5 py-4 text-left text-[13px] font-semibold uppercase tracking-wider text-red-500 hover:bg-red-50 hover:text-red-700">Đăng xuất</button>
          </nav>
        </aside>

        <div className="space-y-6">
          {loading ? (
            <>
              <div className="h-36 animate-pulse bg-gray-100" />
              <div className="h-72 animate-pulse bg-gray-100" />
            </>
          ) : !order ? (
            <div className="border border-red-200 bg-red-50 p-8 text-center text-sm text-red-600">Không tìm thấy đơn hàng.</div>
          ) : (
            <>
              <section className="flex flex-wrap justify-between gap-4 border border-gray-200 bg-[#fafafa] p-6">
                <div>
                  <h2 className="mb-1 text-xl font-black uppercase tracking-widest">{order.orderCode || `#${order.id}`}</h2>
                  <p className="text-xs text-gray-500">Ngày đặt: {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "-"}</p>
                </div>
                <div className="bg-gray-200 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-gray-700">{statusLabel(order.status)}</div>
              </section>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <section className="border border-gray-200 p-6">
                  <h3 className="mb-4 border-b border-gray-100 pb-2 text-[11px] font-black uppercase tracking-widest text-gray-500">Thông tin giao hàng</h3>
                  <div className="space-y-2 text-[13px]">
                    <p><span className="font-semibold text-gray-600">Họ tên:</span> {order.customerName || "-"}</p>
                    <p><span className="font-semibold text-gray-600">Điện thoại:</span> {order.phone || "-"}</p>
                    <p><span className="font-semibold text-gray-600">Địa chỉ:</span> {order.address || "-"}</p>
                    {order.note && <p><span className="font-semibold text-gray-600">Ghi chú:</span> {order.note}</p>}
                  </div>
                </section>

                <section className="border border-gray-200 p-6">
                  <h3 className="mb-4 border-b border-gray-100 pb-2 text-[11px] font-black uppercase tracking-widest text-gray-500">Thanh toán</h3>
                  <div className="space-y-2 text-[13px]">
                    <div className="flex justify-between"><span className="text-gray-600">Phương thức:</span><span className="font-semibold">{order.paymentMethod || "-"}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Tạm tính:</span><span className="font-semibold">{(order.subTotal ?? 0).toLocaleString("vi-VN")} đ</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Giảm giá:</span><span className="font-semibold">{(order.discountAmount ?? 0).toLocaleString("vi-VN")} đ</span></div>
                    <div className="flex justify-between border-t border-gray-100 pt-3 text-base"><span className="font-black">Tổng cộng:</span><span className="font-black">{(order.totalAmount ?? 0).toLocaleString("vi-VN")} đ</span></div>
                  </div>
                </section>
              </div>

              <section className="border border-gray-200">
                <h3 className="border-b border-gray-200 bg-[#fafafa] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-gray-500">Sản phẩm ({order.items?.length || 0})</h3>
                <div className="divide-y divide-gray-100">
                  {(order.items ?? []).length === 0 ? (
                    <p className="p-6 text-sm text-gray-500">Đơn hàng chưa có sản phẩm.</p>
                  ) : (
                    order.items?.map((detail) => (
                      <div key={detail.id} className="flex gap-4 p-6">
                        <div className="h-24 w-20 flex-shrink-0 bg-gray-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={absoluteImage(detail.productImage)} alt={detail.productName || "Product"} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex flex-1 flex-col justify-center">
                          <Link href={`/products/${detail.productId}`} className="inline-block w-fit text-sm font-bold text-black hover:underline">
                            {detail.productName || "Sản phẩm"}
                          </Link>
                          <p className="mt-1 text-xs text-gray-500">{detail.color || "-"} / {detail.size || "-"} / Số lượng: <span className="font-semibold text-black">{detail.quantity}</span></p>
                          <p className="mt-2 text-xs text-gray-500">Giá lúc mua: <span className="font-bold text-black">{detail.unitPrice.toLocaleString("vi-VN")} đ</span></p>
                        </div>
                        <div className="flex items-center text-right">
                          <p className="text-sm font-black text-black">{(detail.subtotal ?? detail.quantity * detail.unitPrice).toLocaleString("vi-VN")} đ</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
