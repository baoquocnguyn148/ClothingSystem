"use client";

import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { ResourceRow, ResourceTable } from "@/components/admin/resource-table";

const statuses = ["Pending", "Approved", "Rejected", "Completed"];

export default function AdminReturnsPage() {
  const updateStatus = async (row: ResourceRow, status: string, reload: () => Promise<void>) => {
    try {
      await apiClient.patch(`/admin/returns/${row.id}/status`, { adminNote: `Updated to ${status}` }, { params: { status } });
      toast.success("Đã cập nhật yêu cầu đổi trả.");
      await reload();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Cập nhật đổi trả thất bại."));
    }
  };

  return (
    <ResourceTable
      title="Returns & Refunds"
      eyebrow="ERP / After-sales"
      endpoint="/admin/returns"
      emptyText="Chưa có yêu cầu đổi trả."
      columns={[
        { key: "orderCode", label: "Order", render: (row) => <span className="font-bold text-slate-950">{String(row.orderCode ?? `#${row.orderId}`)}</span> },
        { key: "customerName", label: "Customer" },
        { key: "reason", label: "Reason" },
        { key: "status", label: "Status", align: "center", render: (row) => <span className="bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest">{String(row.status ?? "-")}</span> },
        { key: "refundAmount", label: "Refund", align: "right", render: (row) => `${Number(row.refundAmount ?? 0).toLocaleString("vi-VN")} đ` },
        { key: "createdAt", label: "Created", align: "right" },
      ]}
      actions={(row, reload) => (
        <select
          value={String(row.status ?? "Pending")}
          onChange={(event) => void updateStatus(row, event.target.value, reload)}
          className="border border-slate-300 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-slate-950"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      )}
    />
  );
}
