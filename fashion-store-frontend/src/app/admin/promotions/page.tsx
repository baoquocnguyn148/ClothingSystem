"use client";

import { ResourceTable } from "@/components/admin/resource-table";

export default function AdminPromotionsPage() {
  return (
    <div className="space-y-10">
      <ResourceTable
        title="Vouchers"
        eyebrow="CRM / Promotions"
        endpoint="/admin/vouchers"
        emptyText="Chưa có voucher."
        columns={[
          { key: "code", label: "Code", render: (row) => <span className="font-bold text-slate-950">{String(row.code ?? "-")}</span> },
          { key: "discountAmount", label: "Discount", align: "right", render: (row) => `${Number(row.discountAmount ?? 0).toLocaleString("vi-VN")} đ` },
          { key: "minOrderAmount", label: "Min order", align: "right", render: (row) => `${Number(row.minOrderAmount ?? 0).toLocaleString("vi-VN")} đ` },
          { key: "usedCount", label: "Used", align: "right" },
          { key: "maxUsageCount", label: "Limit", align: "right" },
          { key: "expiryDate", label: "Expiry", align: "right" },
          { key: "isActive", label: "Status", align: "center", render: (row) => (row.isActive ? "Active" : "Inactive") },
        ]}
      />

      <ResourceTable
        title="Campaigns"
        eyebrow="CRM / Lifecycle"
        endpoint="/admin/campaigns"
        emptyText="Chưa có campaign."
        columns={[
          { key: "name", label: "Campaign", render: (row) => <span className="font-bold text-slate-950">{String(row.name ?? "-")}</span> },
          { key: "targetSegment", label: "Segment" },
          { key: "voucher.code", label: "Voucher" },
          { key: "startDate", label: "Start", align: "right" },
          { key: "endDate", label: "End", align: "right" },
          { key: "recipientCount", label: "Recipients", align: "right" },
          { key: "isSent", label: "Sent", align: "center", render: (row) => (row.isSent ? "Sent" : "Draft") },
        ]}
      />
    </div>
  );
}
