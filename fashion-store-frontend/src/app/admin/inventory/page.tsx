"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";
import { unwrap } from "@/lib/api";

type InventoryRow = {
  id: number;
  quantityOnHand?: number;
  stock?: number;
  lastUpdated?: string;
  lastRestockDate?: string;
  productSku?: {
    sku?: string;
    skuCode?: string;
    color?: string;
    size?: string;
    product?: { name?: string };
  };
};

export default function AdminInventoryPage() {
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/admin/inventory")
      .then((res) => setInventory(unwrap<InventoryRow[]>(res.data) ?? []))
      .catch(() => setInventory([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1 className="mb-6 text-3xl font-black tracking-wide text-slate-950">Inventory</h1>
      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Product SKU</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Attributes</th>
              <th className="px-6 py-4 text-center text-[11px] font-black uppercase tracking-widest text-slate-500">Stock Level</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">Loading inventory...</td></tr>
            ) : inventory.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">No inventory data.</td></tr>
            ) : inventory.map((item) => {
              const stock = item.quantityOnHand ?? item.stock ?? 0;
              return (
                <tr key={item.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-950">{item.productSku?.product?.name || "Product"}</p>
                    <p className="text-[11px] font-medium text-slate-400">SKU: {item.productSku?.skuCode || item.productSku?.sku || item.id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {item.productSku?.color && <span className="bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">Color: {item.productSku.color}</span>}
                      {item.productSku?.size && <span className="bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">Size: {item.productSku.size}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-black ${stock <= 5 ? "text-rose-600" : "text-slate-950"}`}>{stock}</span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-slate-500">
                    {item.lastUpdated || item.lastRestockDate ? new Date(item.lastUpdated || item.lastRestockDate || "").toLocaleDateString("vi-VN") : "N/A"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
