"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ShieldCheck, Truck, CreditCard } from "lucide-react";
import apiClient, { getApiErrorMessage } from "@/lib/axios";
import { unwrap } from "@/lib/api";
import { useCart } from "@/features/cart/cart-context";

type CheckoutResponse = { id?: number; orderCode?: string; paymentUrl?: string; checkoutUrl?: string };

const PHONE_RE = /^(0|\+84)[0-9]{8,10}$/;

export default function CheckoutPage() {
  const { items, total, clear, getLineId } = useCart();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!customerName.trim()) e.customerName = "Vui lòng nhập họ tên.";
    if (!phone.trim()) e.phone = "Vui lòng nhập số điện thoại.";
    else if (!PHONE_RE.test(phone.trim())) e.phone = "Số điện thoại không hợp lệ (VD: 0912345678).";
    if (!address.trim()) e.address = "Vui lòng nhập địa chỉ giao hàng.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const canSubmit = useMemo(
    () => items.length > 0 && !submitting,
    [items.length, submitting]
  );

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const payload = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        note: note.trim() || null,
        voucherCode: voucherCode.trim() || null,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.productId,
          productSkuId: item.productSkuId ?? null,
          quantity: item.quantity,
        })),
      };
      const response = await apiClient.post("/commerce/checkout", payload);
      const order = unwrap<CheckoutResponse>(response.data);
      clear();
      toast.success("Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại BN STORE.");

      if (paymentMethod === "VNPAY" && (order?.paymentUrl || order?.checkoutUrl)) {
        window.location.href = String(order.paymentUrl || order.checkoutUrl);
        return;
      }

      router.push(`/checkout/result?status=success${order?.id ? `&orderId=${order.id}` : ""}${order?.orderCode ? `&code=${order.orderCode}` : ""}`);
    } catch (error: unknown) {
      const msg = getApiErrorMessage(error, "Không thể tạo đơn hàng. Vui lòng kiểm tra lại thông tin.");
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && !submitting) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-24 text-center">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400 mb-4">Giỏ hàng</p>
        <p className="text-xl font-black uppercase tracking-widest mb-6">Giỏ hàng của bạn đang trống</p>
        <Link href="/products" className="inline-block bg-black px-10 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-slate-800 transition-colors">
          Khám phá sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-10 lg:px-8">
      {/* Header */}
      <div className="mb-10">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400 mb-1">BN STORE</p>
        <h1 className="text-2xl font-black uppercase tracking-widest">Thanh toán</h1>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
        {/* LEFT: Form */}
        <form onSubmit={submit} noValidate className="space-y-6">

          {/* Shipping Info */}
          <section className="border border-slate-200 p-6">
            <h2 className="mb-5 text-xs font-black uppercase tracking-[0.2em]">
              <span className="inline-flex items-center gap-2">
                <Truck size={14} />
                Thông tin giao hàng
              </span>
            </h2>
            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold mb-2">
                  Họ và tên người nhận <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => { setCustomerName(e.target.value); setErrors((p) => ({ ...p, customerName: "" })); }}
                  placeholder="Nguyễn Văn A"
                  className={`w-full border px-4 py-3 text-sm outline-none focus:border-black transition-colors ${errors.customerName ? "border-rose-400 bg-rose-50" : "border-slate-300"}`}
                />
                {errors.customerName && <p className="mt-1 text-xs text-rose-600">{errors.customerName}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold mb-2">
                  Số điện thoại <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, phone: "" })); }}
                  placeholder="0912 345 678"
                  className={`w-full border px-4 py-3 text-sm outline-none focus:border-black transition-colors ${errors.phone ? "border-rose-400 bg-rose-50" : "border-slate-300"}`}
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold mb-2">
                  Địa chỉ giao hàng <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setErrors((p) => ({ ...p, address: "" })); }}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                  className={`w-full border px-4 py-3 text-sm outline-none focus:border-black transition-colors ${errors.address ? "border-rose-400 bg-rose-50" : "border-slate-300"}`}
                />
                {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-bold mb-2">Ghi chú (tùy chọn)</label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ghi chú thêm về đơn hàng (thời gian nhận, tầng, ...)."
                  className="w-full border border-slate-300 px-4 py-3 text-sm outline-none focus:border-black transition-colors resize-none"
                />
              </div>
            </div>
          </section>

          {/* Payment Methods */}
          <section className="border border-slate-200 p-6">
            <h2 className="mb-5 text-xs font-black uppercase tracking-[0.2em]">
              <span className="inline-flex items-center gap-2">
                <CreditCard size={14} />
                Phương thức thanh toán
              </span>
            </h2>
            <div className="space-y-3">
              {[
                { value: "COD", label: "Thanh toán khi nhận hàng (COD)", sub: "Trả tiền mặt khi nhận hàng tại nhà" },
                { value: "VNPAY", label: "Thanh toán qua VNPAY", sub: "ATM, Visa, Mastercard, VNPAY QR" },
              ].map(({ value, label, sub }) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-start gap-4 border p-4 transition-colors ${
                    paymentMethod === value ? "border-black bg-slate-50" : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <input
                    type="radio" name="payment" value={value}
                    checked={paymentMethod === value}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-0.5 h-4 w-4 accent-black"
                  />
                  <div>
                    <p className="text-sm font-bold">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Error */}
          {submitError && (
            <div className="border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-black px-6 py-4 text-sm font-black uppercase tracking-[0.15em] text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Đang xử lý...
              </span>
            ) : (
              `Hoàn tất đặt hàng · ${total.toLocaleString("vi-VN")} đ`
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={13} />
            <span>Thông tin của bạn được bảo mật và mã hóa</span>
          </div>
        </form>

        {/* RIGHT: Order Summary */}
        <aside className="sticky top-24 h-fit border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-xs font-black uppercase tracking-[0.2em]">Đơn hàng của bạn</h2>
            <p className="text-xs text-slate-500 mt-0.5">{items.length} sản phẩm</p>
          </div>

          <div className="max-h-[320px] overflow-y-auto px-6 py-4 space-y-4">
            {items.map((item) => (
              <div key={getLineId(item)} className="flex gap-4">
                <div className="relative h-[72px] w-14 flex-shrink-0 bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl || "/placeholder-product.jpg"}
                    alt={item.name}
                    className="h-full w-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black text-[9px] font-black text-white">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-xs font-bold leading-snug">{item.name}</h3>
                  {(item.color || item.size) && (
                    <p className="mt-0.5 text-[10px] uppercase text-slate-400 tracking-wider">
                      {[item.color, item.size].filter(Boolean).join(" / ")}
                    </p>
                  )}
                </div>
                <span className="text-sm font-black flex-shrink-0">
                  {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                </span>
              </div>
            ))}
          </div>

          {/* Voucher */}
          <div className="border-t border-slate-100 px-6 py-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Mã giảm giá"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                className="min-w-0 flex-1 border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-black transition-colors"
              />
              <button
                type="button"
                onClick={() => toast("Mã giảm giá sẽ được kiểm tra khi đặt hàng.")}
                className="bg-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-colors"
              >
                Áp dụng
              </button>
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-slate-100 px-6 py-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính</span>
              <span className="font-bold">{total.toLocaleString("vi-VN")} đ</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Phí vận chuyển</span>
              <span className="text-emerald-600 font-bold">Miễn phí</span>
            </div>
          </div>
          <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between">
            <span className="text-sm font-black uppercase tracking-widest">Tổng cộng</span>
            <span className="text-xl font-black">{total.toLocaleString("vi-VN")} đ</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
