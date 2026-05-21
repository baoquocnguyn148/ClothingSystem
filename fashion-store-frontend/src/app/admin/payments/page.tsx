"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminPaymentsPage() {
  return (
    <ResourceTable
      title="Payment Events"
      eyebrow="ERP / Finance control"
      endpoint="/admin/payment-events"
      emptyText="Chưa có sự kiện thanh toán."
      columns={[
        { key: "provider", label: "Provider", render: (row) => <span className="font-bold text-slate-950">{String(row.provider ?? "-")}</span> },
        { key: "transactionId", label: "Transaction" },
        { key: "orderCode", label: "Order" },
        { key: "isSuccessful", label: "Result", align: "center", render: (row) => (row.isSuccessful ? "Success" : "Failed") },
        { key: "processedAt", label: "Processed", align: "right" },
        { key: "createdAt", label: "Logged", align: "right" },
      ]}
    />
  );
}
