"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Boxes, Package, ReceiptText, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

type DashboardSummary = {
  revenue?: number;
  totalRevenue?: number;
  totalOrders?: number;
  pendingOrders?: number;
  totalProducts?: number;
  totalCustomers?: number;
};

type DashboardStats = {
  weeklyRevenue?: { date: string; label: string; revenue: number; orders: number }[];
  categoryShare?: { category: string; quantity: number; revenue: number }[];
  recentOrders?: { id: number; orderCode?: string; customerName?: string; totalAmount?: number; status?: string }[];
};

const COLORS = ["#020617", "#334155", "#64748b", "#94a3b8", "#cbd5e1", "#e2e8f0"];

function CardSkeleton() {
  return <div className="h-[132px] animate-pulse bg-slate-200" />;
}

function formatMoney(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`;
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>({});
  const [stats, setStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, statsRes] = await Promise.all([
          apiClient.get("/admin/dashboard"),
          apiClient.get("/admin/dashboard/stats"),
        ]);
        setSummary(unwrap<DashboardSummary>(summaryRes.data) ?? {});
        setStats(unwrap<DashboardStats>(statsRes.data) ?? {});
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Không tải được dashboard admin."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const revenue = summary.totalRevenue ?? summary.revenue ?? 0;
  const kpiCards = [
    { label: "Doanh thu", value: formatMoney(revenue), Icon: BarChart3 },
    { label: "Đơn hàng", value: summary.totalOrders ?? 0, Icon: ReceiptText },
    { label: "Chờ xử lý", value: summary.pendingOrders ?? 0, Icon: Boxes },
    { label: "Khách hàng", value: summary.totalCustomers ?? 0, Icon: Users },
  ];

  return (
    <section>
      <div className="mb-8">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">BN STORE ADMIN</p>
        <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Tổng quan vận hành, doanh thu và hiệu suất bán hàng.</p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? [1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)
          : kpiCards.map(({ label, value, Icon }) => (
              <article key={label} className="border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex h-10 w-10 items-center justify-center bg-slate-950 text-white">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <p className="mb-1 text-xs font-black uppercase tracking-widest text-slate-500">{label}</p>
                <p className="text-2xl font-black text-slate-950">{value}</p>
              </article>
            ))}
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-sm font-black uppercase tracking-[0.2em] text-slate-950">Doanh thu 7 ngày</h2>
          {loading ? (
            <div className="h-[300px] animate-pulse bg-slate-100" />
          ) : (stats.weeklyRevenue?.length ?? 0) > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyRevenue}>
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(value) => `${Number(value) / 1000000}M`} />
                  <Tooltip formatter={(value) => formatMoney(Number(value))} cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="revenue" fill="#020617" radius={0} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[300px] items-center justify-center border border-dashed border-slate-200 text-sm text-slate-500">
              Chưa có dữ liệu doanh thu.
            </div>
          )}
        </section>

        <section className="border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-sm font-black uppercase tracking-[0.2em] text-slate-950">Tỷ trọng danh mục</h2>
          {loading ? (
            <div className="h-[300px] animate-pulse bg-slate-100" />
          ) : (stats.categoryShare?.length ?? 0) > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.categoryShare} dataKey="revenue" nameKey="category" innerRadius={64} outerRadius={110} paddingAngle={2}>
                    {stats.categoryShare?.map((entry, index) => (
                      <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[300px] items-center justify-center border border-dashed border-slate-200 text-sm text-slate-500">
              Chưa có dữ liệu danh mục.
            </div>
          )}
        </section>
      </div>

      <section className="border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-black tracking-wide text-slate-950">Đơn hàng gần đây</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-slate-700 hover:text-black">
            Xem tất cả
          </Link>
        </div>
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-10 animate-pulse bg-slate-100" />)}
          </div>
        ) : stats.recentOrders?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-black">
                      <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                        {order.orderCode || `#${order.id}`}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{order.customerName || "Guest"}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-700">
                        {order.status || "Processing"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-black">{formatMoney(order.totalAmount ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-sm text-slate-500">Chưa có đơn hàng gần đây.</p>
        )}
      </section>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          { href: "/admin/products", label: "Sản phẩm", desc: "Catalogue, ảnh, giá và tồn kho.", Icon: Package },
          { href: "/admin/orders", label: "Đơn hàng", desc: "Theo dõi trạng thái và xử lý vận hành.", Icon: ReceiptText },
          { href: "/admin/customers", label: "Khách hàng", desc: "Hồ sơ, lịch sử mua và phân nhóm.", Icon: Users },
        ].map(({ href, label, desc, Icon }) => (
          <Link key={href} href={href} className="group border border-slate-200 bg-white p-6 transition-colors hover:border-slate-950">
            <Icon className="mb-4 text-slate-950" size={24} aria-hidden="true" />
            <h3 className="mb-1 font-black text-slate-950">{label}</h3>
            <p className="text-sm leading-6 text-slate-500">{desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
