"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";
import { unwrap } from "@/lib/api";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/catalog/categories")
      .then((res) => setCategories(unwrap<Category[]>(res.data) ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black tracking-wide text-slate-900">Categories</h1>
        <button
          disabled
          title="Category create/edit form is not implemented in this admin UI yet."
          className="cursor-not-allowed bg-slate-300 text-slate-600 px-5 py-2 rounded-lg font-bold text-sm"
        >
          + Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">ID</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">Name</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">Slug</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-sm">Loading categories...</td></tr>
            ) : categories.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-sm">No categories found.</td></tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{c.id}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{c.name}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                      {c.slug || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button disabled title="Category edit is not implemented yet." className="cursor-not-allowed text-slate-300 transition-colors p-1">
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                    </button>
                    <button disabled title="Category delete is not implemented yet." className="cursor-not-allowed text-slate-300 transition-colors p-1">
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                    </button>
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
