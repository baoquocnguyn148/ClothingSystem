"use client";

import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { ResourceRow, ResourceTable } from "@/components/admin/resource-table";

const statuses = ["Draft", "Sent", "Confirmed", "Received", "Cancelled"];

export default function AdminProcurementPage() {
  const updateStatus = async (row: ResourceRow, status: string, reload: () => Promise<void>) => {
    try {
      await apiClient.patch(`/admin/purchase-orders/${row.id}/status`, null, { params: { status } });
      toast.success("Đã cập nhật trạng thái phiếu mua.");
      await reload();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Cập nhật phiếu mua thất bại."));
    }
  };

  return (
    <ResourceTable
      title="Purchase Orders"
      eyebrow="ERP / Procurement"
      endpoint="/admin/purchase-orders"
      emptyText="Chưa có phiếu mua hàng."
      columns={[
        { key: "poCode", label: "PO Code", render: (row) => <span className="font-bold text-slate-950">{String(row.poCode ?? `#${row.id}`)}</span> },
        { key: "supplier.name", label: "Supplier" },
        { key: "store.name", label: "Store" },
        { key: "status", label: "Status", align: "center", render: (row) => <span className="bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest">{String(row.status ?? "-")}</span> },
        { key: "itemCount", label: "Qty", align: "right" },
        { key: "totalCost", label: "Total", align: "right", render: (row) => `${Number(row.totalCost ?? 0).toLocaleString("vi-VN")} đ` },
        { key: "expectedDate", label: "Expected", align: "right" },
      ]}
      actions={(row, reload) => (
        <select
          value={String(row.status ?? "Draft")}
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
