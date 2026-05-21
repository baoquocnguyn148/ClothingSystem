"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";
import { unwrap } from "@/lib/api";

type AdminRow = Record<string, unknown> & { id?: string | number };

type AdminPageProps = {
  title: string;
  endpoint: string;
  renderItem?: (item: AdminRow, index: number) => React.ReactNode;
};

export function AdminPage({ title, endpoint, renderItem }: AdminPageProps) {
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await apiClient.get(endpoint);
        const data = unwrap<AdminRow[]>(response.data);
        setRows(Array.isArray(data) ? data : []);
      } catch {
        setRows([]);
        setError("Không tải được dữ liệu module.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [endpoint]);

  return (
    <section>
      <h1 className="mb-5 text-2xl font-black tracking-wide">{title}</h1>
      {error ? <div className="mb-4 border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
      <div className="overflow-hidden border border-slate-200 bg-white">
        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-12 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">Chưa có dữ liệu.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((row, index) => (
              <li key={row.id ?? index} className="p-4 text-sm">
                {renderItem ? renderItem(row, index) : <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(row, null, 2)}</pre>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
