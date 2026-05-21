"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/axios";
import { unwrap } from "@/lib/api";

type AuditLog = {
  id: number;
  userId: string;
  action: string;
  entityName: string;
  entityId: string;
  timestamp: string;
  details: string;
};

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/admin/audit-logs")
      .then((res) => setLogs(unwrap<AuditLog[]>(res.data) ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black tracking-wide text-slate-900">Audit Logs</h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">Timestamp</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">User / Action</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500">Entity</th>
              <th className="px-6 py-4 text-[11px] font-black tracking-widest uppercase text-slate-500 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-sm">Loading logs...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400 text-sm">No audit logs found.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-xs font-bold text-slate-900">
                    {new Date(log.timestamp).toLocaleString("vi-VN")}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-bold text-slate-900">{log.userId}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded w-fit ${
                        log.action.includes('Delete') ? 'bg-rose-100 text-rose-700' :
                        log.action.includes('Create') ? 'bg-emerald-100 text-emerald-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {log.action}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-600">
                      {log.entityName} <span className="text-slate-400">#{log.entityId}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-xs font-bold uppercase tracking-wider text-cyan-600 hover:text-cyan-800">
                      View JSON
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
