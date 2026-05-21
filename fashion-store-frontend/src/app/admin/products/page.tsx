"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { ImageUp, Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";

type ProductRow = {
  id: number;
  name?: string;
  imageUrl?: string | null;
  price?: number;
  stock?: number;
  category?: { name?: string };
  skus?: { stock?: number }[];
};

type PendingUpload = {
  file: File;
  previewUrl: string;
};

function absoluteImage(url?: string | null) {
  if (!url) return "/placeholder-product.jpg";
  if (url.startsWith("http")) return url;
  return url;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploads, setUploads] = useState<Record<number, PendingUpload>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadProducts = async () => {
    try {
      const res = await apiClient.get("/catalog/products");
      setProducts(unwrap<ProductRow[]>(res.data) ?? []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không tải được danh sách sản phẩm."));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const totalProducts = useMemo(() => products.length, [products]);

  const chooseFile = (productId: number, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh hợp lệ.");
      return;
    }

    setUploads((prev) => {
      if (prev[productId]) URL.revokeObjectURL(prev[productId].previewUrl);
      return { ...prev, [productId]: { file, previewUrl: URL.createObjectURL(file) } };
    });
  };

  const clearPreview = (productId: number) => {
    setUploads((prev) => {
      if (prev[productId]) URL.revokeObjectURL(prev[productId].previewUrl);
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const uploadImage = async (product: ProductRow) => {
    const pending = uploads[product.id];
    if (!pending) {
      toast.error("Chọn ảnh trước khi upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", pending.file);

    setBusyId(product.id);
    try {
      const res = await apiClient.post(`/admin/products/${product.id}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const payload = unwrap<{ imageUrl?: string }>(res.data);
      setProducts((prev) => prev.map((item) => (item.id === product.id ? { ...item, imageUrl: payload?.imageUrl ?? item.imageUrl } : item)));
      clearPreview(product.id);
      toast.success("Đã cập nhật ảnh sản phẩm.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Upload ảnh thất bại."));
    } finally {
      setBusyId(null);
    }
  };

  const deleteImage = async (product: ProductRow) => {
    setBusyId(product.id);
    try {
      await apiClient.delete(`/admin/products/${product.id}/image`);
      setProducts((prev) => prev.map((item) => (item.id === product.id ? { ...item, imageUrl: null } : item)));
      clearPreview(product.id);
      toast.success("Đã xóa ảnh sản phẩm.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Xóa ảnh thất bại."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">{totalProducts} sản phẩm</p>
          <h1 className="mt-2 text-3xl font-black tracking-wide text-slate-950">Products</h1>
        </div>
        <button
          disabled
          title="Product create/edit form is not implemented in this admin UI yet."
          className="flex cursor-not-allowed items-center justify-center gap-2 bg-slate-300 px-5 py-3 text-sm font-bold text-slate-600"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="overflow-hidden border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Product</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Category</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Price</th>
              <th className="px-6 py-4 text-[11px] font-black uppercase tracking-widest text-slate-500">Stock</th>
              <th className="px-6 py-4 text-right text-[11px] font-black uppercase tracking-widest text-slate-500">Media</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td colSpan={5} className="px-6 py-4">
                    <div className="h-16 animate-pulse bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                  Không tìm thấy sản phẩm.
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const stock = product.stock ?? product.skus?.reduce((sum, sku) => sum + (sku.stock ?? 0), 0) ?? 0;
                const pending = uploads[product.id];
                const preview = pending?.previewUrl || absoluteImage(product.imageUrl);
                const busy = busyId === product.id;

                return (
                  <tr key={product.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-16 flex-shrink-0 overflow-hidden bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={preview} alt={product.name || "Product"} className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-950">{product.name || "Unnamed product"}</p>
                          <p className="text-[11px] font-medium text-slate-400">ID: {product.id}</p>
                          {pending && <p className="mt-1 text-[11px] font-bold text-slate-600">Preview: {pending.file.name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">{product.category?.name || "Uncategorized"}</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-950">{(product.price ?? 0).toLocaleString("vi-VN")} đ</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold ${stock <= 5 ? "text-rose-600" : "text-slate-600"}`}>{stock} in stock</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-2 border border-slate-300 px-3 py-2 text-xs font-black uppercase tracking-widest text-slate-700 hover:border-slate-950">
                          <ImageUp size={14} />
                          Chọn ảnh
                          <input type="file" accept="image/*" className="sr-only" onChange={(event) => chooseFile(product.id, event)} />
                        </label>
                        {pending && (
                          <>
                            <button
                              onClick={() => void uploadImage(product)}
                              disabled={busy}
                              className="bg-slate-950 px-3 py-2 text-xs font-black uppercase tracking-widest text-white disabled:opacity-50"
                            >
                              {busy ? "Đang lưu" : "Upload"}
                            </button>
                            <button onClick={() => clearPreview(product.id)} className="border border-slate-300 p-2 text-slate-500 hover:text-slate-950" aria-label="Hủy preview">
                              <X size={16} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => void deleteImage(product)}
                          disabled={busy}
                          className="border border-slate-300 p-2 text-slate-500 hover:border-rose-600 hover:text-rose-600 disabled:opacity-50"
                          aria-label="Xóa ảnh"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
