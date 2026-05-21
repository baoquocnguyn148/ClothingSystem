"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminHrPage() {
  return (
    <div className="space-y-10">
      <ResourceTable
        title="Employees"
        eyebrow="HRM / Workforce"
        endpoint="/hrm/employees"
        emptyText="Chưa có nhân sự."
        columns={[
          { key: "fullName", label: "Employee", render: (row) => <span className="font-bold text-slate-950">{String(row.fullName ?? "-")}</span> },
          { key: "position", label: "Position" },
          { key: "department.name", label: "Department" },
          { key: "phone", label: "Phone" },
          { key: "email", label: "Email" },
          { key: "isActive", label: "Status", align: "center", render: (row) => (row.isActive ? "Active" : "Inactive") },
        ]}
      />

      <ResourceTable
        title="Attendances"
        eyebrow="HRM / Timekeeping"
        endpoint="/hrm/attendances"
        emptyText="Chưa có dữ liệu chấm công."
        columns={[
          { key: "employee.fullName", label: "Employee" },
          { key: "date", label: "Date" },
          { key: "checkIn", label: "Check in" },
          { key: "checkOut", label: "Check out" },
          { key: "totalHours", label: "Hours", align: "right" },
          { key: "status", label: "Status", align: "center" },
        ]}
      />

      <ResourceTable
        title="Schedules"
        eyebrow="HRM / Planning"
        endpoint="/hrm/schedules"
        emptyText="Chưa có lịch làm việc."
        columns={[
          { key: "employee.fullName", label: "Employee" },
          { key: "shift.name", label: "Shift" },
          { key: "date", label: "Date" },
          { key: "status", label: "Status", align: "center" },
        ]}
      />

      <ResourceTable
        title="Leave Requests"
        eyebrow="HRM / Leave management"
        endpoint="/hrm/leave-requests"
        emptyText="Chưa có đơn nghỉ phép."
        columns={[
          { key: "employee.fullName", label: "Employee" },
          { key: "leaveType", label: "Type" },
          { key: "startDate", label: "Start" },
          { key: "endDate", label: "End" },
          { key: "status", label: "Status", align: "center" },
          { key: "reason", label: "Reason" },
        ]}
      />
    </div>
  );
}
