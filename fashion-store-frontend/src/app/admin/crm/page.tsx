"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

type Summary = Record<string, unknown>;

function metricValue(value: unknown) {
  if (typeof value === "number") return value.toLocaleString("vi-VN");
  if (typeof value === "string") return value;
  if (value == null) return "-";
  return JSON.stringify(value);
}

export default function AdminCrmPage() {
  const [summary, setSummary] = useState<Summary>({});
  const [segments, setSegments] = useState<Summary>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryRes, segmentsRes] = await Promise.all([
          apiClient.get("/insights/analytics-summary"),
          apiClient.get("/insights/crm/rfm-segments"),
        ]);
        setSummary(unwrap<Summary>(summaryRes.data) ?? {});
        setSegments(unwrap<Summary>(segmentsRes.data) ?? {});
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Không tải được CRM insights."));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <section>
      <div className="mb-6">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">CRM / Customer intelligence</p>
        <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">CRM Insights</h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-32 animate-pulse bg-slate-100" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <section className="border border-slate-200 bg-white p-6">
            <h2 className="mb-5 text-sm font-black uppercase tracking-[0.2em] text-slate-950">Analytics Summary</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Object.entries(summary).length === 0 ? (
                <p className="text-sm text-slate-500">Chưa có dữ liệu CRM summary.</p>
              ) : (
                Object.entries(summary).map(([key, value]) => (
                  <article key={key} className="border border-slate-100 bg-slate-50 p-4">
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">{key}</p>
                    <p className="mt-2 break-words text-xl font-black text-slate-950">{metricValue(value)}</p>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="border border-slate-200 bg-white p-6">
            <h2 className="mb-5 text-sm font-black uppercase tracking-[0.2em] text-slate-950">RFM Segments</h2>
            <div className="space-y-3">
              {Object.entries(segments).length === 0 ? (
                <p className="text-sm text-slate-500">Chưa có dữ liệu phân khúc.</p>
              ) : (
                Object.entries(segments).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between border border-slate-100 px-4 py-3">
                    <span className="text-sm font-bold text-slate-950">{key}</span>
                    <span className="max-w-[60%] truncate text-right text-sm text-slate-600">{metricValue(value)}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
