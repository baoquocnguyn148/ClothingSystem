"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";
import { useAuth } from "@/features/auth/auth-context";

type Address = { id: number; fullName: string; phoneNumber: string; addressLine: string; isDefault?: boolean };
type FormState = { fullName: string; phoneNumber: string; addressLine: string; isDefault: boolean };

const emptyForm: FormState = { fullName: "", phoneNumber: "", addressLine: "", isDefault: false };

export default function AccountAddressesPage() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/login");
  }, [isLoading, isAuthenticated, router]);

  const loadAddresses = async () => {
    try {
      const res = await apiClient.get("/commerce/addresses");
      setAddresses(unwrap<Address[]>(res.data) ?? []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không tải được sổ địa chỉ."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) void loadAddresses();
  }, [isAuthenticated]);

  const validate = () => {
    if (form.fullName.trim().length < 2) return "Họ tên phải có ít nhất 2 ký tự.";
    if (!/^\d{9,12}$/.test(form.phoneNumber.trim())) return "Số điện thoại không hợp lệ.";
    if (form.addressLine.trim().length < 10) return "Địa chỉ cần chi tiết hơn.";
    return "";
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await apiClient.put(`/commerce/addresses/${editingId}`, form);
        toast.success("Đã cập nhật địa chỉ.");
      } else {
        await apiClient.post("/commerce/addresses", form);
        toast.success("Đã thêm địa chỉ mới.");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadAddresses();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Lưu địa chỉ thất bại."));
    } finally {
      setSaving(false);
    }
  };

  const editAddress = (address: Address) => {
    setEditingId(address.id);
    setForm({
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      addressLine: address.addressLine,
      isDefault: Boolean(address.isDefault),
    });
  };

  const removeAddress = async (id: number) => {
    try {
      await apiClient.delete(`/commerce/addresses/${id}`);
      toast.success("Đã xóa địa chỉ.");
      await loadAddresses();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Xóa địa chỉ thất bại."));
    }
  };

  const setAsDefault = async (id: number) => {
    try {
      await apiClient.patch(`/commerce/addresses/${id}/default`);
      toast.success("Đã đặt làm địa chỉ mặc định.");
      await loadAddresses();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Cập nhật địa chỉ mặc định thất bại."));
    }
  };

  if (isLoading || !user) return <div className="mx-auto max-w-[1280px] px-6 py-20 text-center">Đang tải...</div>;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-black uppercase tracking-widest text-black">Sổ địa chỉ</h1>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-[240px_1fr]">
        <aside className="h-fit">
          <nav className="flex flex-col border border-gray-200">
            <Link href="/account" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Thông tin chung</Link>
            <Link href="/account/orders" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Đơn hàng</Link>
            <Link href="/account/addresses" className="border-b border-gray-200 bg-gray-50 px-5 py-4 text-[13px] font-bold uppercase tracking-wider text-black">Sổ địa chỉ</Link>
            <Link href="/account/security" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Bảo mật</Link>
            <Link href="/wishlist" className="border-b border-gray-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50 hover:text-black">Yêu thích</Link>
            <button onClick={() => void logout()} className="px-5 py-4 text-left text-[13px] font-semibold uppercase tracking-wider text-red-500 hover:bg-red-50 hover:text-red-700">Đăng xuất</button>
          </nav>
        </aside>

        <div className="space-y-8">
          <section className="border border-gray-200 bg-[#fafafa] p-8">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest">{editingId ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}</h2>
            <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <input className="border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black" placeholder="Họ và tên" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <input className="border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black" placeholder="Số điện thoại" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
              <input className="border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black md:col-span-2" placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} />
              <label className="flex items-center gap-3 text-sm font-semibold text-gray-700 md:col-span-2">
                <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
                Đặt làm địa chỉ mặc định
              </label>
              <div className="flex gap-3 md:col-span-2">
                <button disabled={saving} className="bg-black px-8 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-gray-800 disabled:opacity-50">
                  {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Thêm địa chỉ"}
                </button>
                {editingId && (
                  <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="border border-gray-300 px-8 py-3 text-xs font-bold uppercase tracking-wider">
                    Hủy
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="border border-gray-200 p-8">
            <h2 className="mb-6 text-sm font-bold uppercase tracking-widest">Địa chỉ của bạn</h2>
            {loading ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {[1, 2].map((row) => <div key={row} className="h-40 animate-pulse bg-gray-100" />)}
              </div>
            ) : addresses.length === 0 ? (
              <div className="border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">Bạn chưa có địa chỉ nào được lưu.</div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {addresses.map((address) => (
                  <article key={address.id} className="relative border border-gray-200 p-5">
                    {address.isDefault && <span className="absolute right-5 top-5 bg-black px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white">Mặc định</span>}
                    <h3 className="mb-2 pr-24 font-bold text-black">{address.fullName}</h3>
                    <div className="mb-5 space-y-1 text-[13px] text-gray-600">
                      <p>Điện thoại: {address.phoneNumber}</p>
                      <p>Địa chỉ: {address.addressLine}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!address.isDefault && (
                        <button onClick={() => void setAsDefault(address.id)} className="inline-flex items-center gap-2 border border-gray-300 px-3 py-2 text-xs font-bold uppercase tracking-wider hover:border-black">
                          <Check size={14} /> Mặc định
                        </button>
                      )}
                      <button onClick={() => editAddress(address)} className="inline-flex items-center gap-2 border border-gray-300 px-3 py-2 text-xs font-bold uppercase tracking-wider hover:border-black">
                        <Pencil size={14} /> Sửa
                      </button>
                      <button onClick={() => void removeAddress(address.id)} className="ml-auto inline-flex items-center gap-2 border border-red-200 px-3 py-2 text-xs font-bold uppercase tracking-wider text-red-600 hover:border-red-600">
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
