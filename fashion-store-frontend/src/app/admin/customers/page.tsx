"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";
import { unwrap } from "@/lib/api";

type Customer = {
  id: number;
  fullName?: string;
  email?: string;
  phone?: string;
  orderCount?: number;
  createdAt?: string;
  joinDate?: string;
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/admin/customers")
      .then((res) => setCustomers(unwrap<Customer[]>(res.data) ?? []))
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1 className="mb-6 text-3xl font-black tracking-wide text-slate-950">Customers</h1>
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Customer</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Contact</th>
              <th className="px-6 py-4 text-center text-[11px] font-black uppercase tracking-widest text-slate-500">Orders</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Join Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">Loading customers...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">No customers found.</td></tr>
            ) : customers.map((customer) => (
              <tr key={customer.id} className="transition-colors hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center bg-slate-950 text-xs font-black text-white">
                      {(customer.fullName || "U").substring(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-950">{customer.fullName || "Unknown Customer"}</p>
                      <p className="text-[11px] font-medium text-slate-400">UID: {customer.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-slate-600">{customer.email || "No email"}</p>
                  <p className="text-[11px] text-slate-400">{customer.phone || "No phone"}</p>
                </td>
                <td className="px-6 py-4 text-center"><span className="text-sm font-black text-slate-950">{customer.orderCount ?? 0}</span></td>
                <td className="px-6 py-4 text-right text-sm text-slate-500">
                  {customer.createdAt || customer.joinDate ? new Date(customer.createdAt || customer.joinDate || "").toLocaleDateString("vi-VN") : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
