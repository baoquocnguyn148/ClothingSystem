"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminKpiPage() {
  return (
    <ResourceTable
      title="KPI Reviews"
      eyebrow="HRM / Performance"
      endpoint="/hrm/kpi-reviews"
      emptyText="Chưa có đánh giá KPI."
      columns={[
        { key: "employee.fullName", label: "Employee", render: (row) => <span className="font-bold text-slate-950">{String((row.employee as { fullName?: string } | undefined)?.fullName ?? "-")}</span> },
        { key: "month", label: "Period", render: (row) => `${row.month}/${row.year}` },
        { key: "salesScore", label: "Sales", align: "right" },
        { key: "attitudeScore", label: "Attitude", align: "right" },
        { key: "teamworkScore", label: "Teamwork", align: "right" },
        { key: "totalScore", label: "Total", align: "right", render: (row) => <span className="font-black text-slate-950">{Number(row.totalScore ?? 0).toLocaleString("vi-VN")}/100</span> },
        { key: "rank", label: "Rank", align: "center", render: (row) => <span className="bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest">{String(row.rank ?? "-")}</span> },
      ]}
    />
  );
}
