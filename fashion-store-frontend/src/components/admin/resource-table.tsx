"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

export type ResourceRow = Record<string, unknown> & { id?: string | number };

type ResourceColumn = {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  render?: (row: ResourceRow) => React.ReactNode;
};

type ResourceTableProps = {
  title: string;
  eyebrow?: string;
  endpoint: string;
  columns: ResourceColumn[];
  emptyText?: string;
  actions?: (row: ResourceRow, reload: () => Promise<void>) => React.ReactNode;
};

function cellValue(row: ResourceRow, key: string) {
  return key.split(".").reduce<unknown>((value, part) => {
    if (value && typeof value === "object" && part in value) {
      return (value as Record<string, unknown>)[part];
    }
    return undefined;
  }, row);
}

function display(value: unknown) {
  if (value == null || value === "") return "-";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return value.toLocaleString("vi-VN");
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(value).toLocaleDateString("vi-VN");
  return String(value);
}

function alignClass(align?: "left" | "center" | "right") {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

export function ResourceTable({ title, eyebrow, endpoint, columns, emptyText = "Không có dữ liệu.", actions }: ResourceTableProps) {
  const [rows, setRows] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(endpoint);
      const data = unwrap<ResourceRow[]>(res.data);
      setRows(Array.isArray(data) ? data : []);
    } catch (error) {
      setRows([]);
      toast.error(getApiErrorMessage(error, `Không tải được ${title}.`));
    } finally {
      setLoading(false);
    }
  }, [endpoint, title]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section>
      <div className="mb-6">
        {eyebrow && <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">{title}</h1>
      </div>

      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {columns.map((column) => (
                <th key={column.key} className={`px-6 py-4 ${alignClass(column.align)} text-[11px] font-black uppercase tracking-widest text-slate-500`}>
                  {column.label}
                </th>
              ))}
              {actions && <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [1, 2, 3, 4, 5].map((item) => (
                <tr key={item}>
                  <td colSpan={columns.length + (actions ? 1 : 0)} className="px-6 py-4">
                    <div className="h-12 animate-pulse bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-6 py-12 text-center text-sm text-slate-500">
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={row.id ?? index} className="transition-colors hover:bg-slate-50">
                  {columns.map((column) => (
                    <td key={column.key} className={`px-6 py-4 ${alignClass(column.align)} text-sm text-slate-700`}>
                      {column.render ? column.render(row) : display(cellValue(row, column.key))}
                    </td>
                  ))}
                  {actions && <td className="px-6 py-4 text-right">{actions(row, load)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
