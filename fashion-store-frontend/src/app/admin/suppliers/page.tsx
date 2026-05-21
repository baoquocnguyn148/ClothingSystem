"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminSuppliersPage() {
  return (
    <ResourceTable
      title="Suppliers"
      eyebrow="ERP / Procurement"
      endpoint="/admin/suppliers"
      emptyText="Chưa có nhà cung cấp."
      columns={[
        { key: "name", label: "Supplier", render: (row) => <span className="font-bold text-slate-950">{String(row.name ?? "-")}</span> },
        { key: "contactPerson", label: "Contact" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "leadTimeDays", label: "Lead time", align: "center", render: (row) => `${row.leadTimeDays ?? 0} ngày` },
        { key: "productCount", label: "Products", align: "right" },
        { key: "purchaseOrderCount", label: "POs", align: "right" },
        { key: "isActive", label: "Status", align: "center", render: (row) => (row.isActive ? "Active" : "Inactive") },
      ]}
    />
  );
}
