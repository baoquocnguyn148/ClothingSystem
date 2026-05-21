"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminPayrollPage() {
  return (
    <ResourceTable
      title="Payroll Processing"
      eyebrow="HRM / Compensation"
      endpoint="/hrm/payrolls"
      emptyText="Chưa có bảng lương."
      columns={[
        { key: "employee.fullName", label: "Employee", render: (row) => <span className="font-bold text-slate-950">{String((row.employee as { fullName?: string } | undefined)?.fullName ?? "-")}</span> },
        { key: "month", label: "Period", render: (row) => `${row.month}/${row.year}` },
        { key: "totalHoursWorked", label: "Hours", align: "right" },
        { key: "totalBaseSalary", label: "Base", align: "right", render: (row) => `${Number(row.totalBaseSalary ?? 0).toLocaleString("vi-VN")} đ` },
        { key: "totalAdditions", label: "Additions", align: "right", render: (row) => `${Number(row.totalAdditions ?? 0).toLocaleString("vi-VN")} đ` },
        { key: "totalDeductions", label: "Deductions", align: "right", render: (row) => `${Number(row.totalDeductions ?? 0).toLocaleString("vi-VN")} đ` },
        { key: "netSalary", label: "Net Pay", align: "right", render: (row) => <span className="font-black text-slate-950">{Number(row.netSalary ?? 0).toLocaleString("vi-VN")} đ</span> },
        { key: "status", label: "Status", align: "center" },
      ]}
    />
  );
}
