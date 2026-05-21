"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ResultContent() {
  const params = useSearchParams();
  const status = params.get("status");
  const orderId = params.get("orderId");
  const orderCode = params.get("code");
  const success = status === "success";

  return (
    <div className="mx-auto max-w-[560px] px-6 py-20 text-center">
      {/* Icon */}
      <div
        className={`mx-auto mb-8 h-20 w-20 flex items-center justify-center text-3xl font-black border-[3px] ${
          success ? "border-black text-black" : "border-rose-400 text-rose-500"
        }`}
      >
        {success ? "✓" : "✕"}
      </div>

      {/* Label */}
      <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400 mb-3">
        {success ? "Xác nhận đơn hàng" : "Lỗi thanh toán"}
      </p>

      {/* Heading */}
      <h1 className="text-2xl font-black tracking-widest uppercase mb-5">
        {success ? "Đặt hàng thành công!" : "Đặt hàng thất bại"}
      </h1>

      {/* Order Info */}
      {success && (orderCode || orderId) && (
        <div className="border border-slate-200 bg-slate-50 px-6 py-4 mb-6 text-left">
          {orderCode && (
            <div className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
              <span className="text-xs text-slate-500">Mã đơn hàng</span>
              <span className="text-sm font-black tracking-widest">{orderCode}</span>
            </div>
          )}
          {orderId && !orderCode && (
            <div className="flex justify-between items-center py-2">
              <span className="text-xs text-slate-500">ID đơn hàng</span>
              <span className="text-sm font-black">#{orderId}</span>
            </div>
          )}
          <div className="flex justify-between items-center py-2 border-t border-slate-100">
            <span className="text-xs text-slate-500">Trạng thái</span>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-600">Đã tiếp nhận</span>
          </div>
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-slate-500 max-w-sm mx-auto leading-7 mb-10">
        {success
          ? "Đơn hàng của bạn đã được ghi nhận. Chúng tôi sẽ liên hệ xác nhận trong thời gian sớm nhất. Cảm ơn bạn đã tin tưởng BN STORE."
          : "Có lỗi xảy ra trong quá trình xử lý đơn hàng. Vui lòng kiểm tra lại thông tin hoặc liên hệ hỗ trợ."}
      </p>

      {/* Actions */}
      <div className="flex justify-center flex-wrap gap-4">
        <Link
          href="/products"
          className="border border-black text-black px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors"
        >
          Tiếp tục mua sắm
        </Link>
        {success ? (
          <Link
            href="/account/orders"
            className="bg-black text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-slate-800 transition-colors"
          >
            Theo dõi đơn hàng
          </Link>
        ) : (
          <Link
            href="/checkout"
            className="bg-black text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-slate-800 transition-colors"
          >
            Thử lại
          </Link>
        )}
      </div>

      {!success && (
        <p className="text-xs text-slate-400 mt-10">
          Cần hỗ trợ? Email{" "}
          <a href="mailto:support@bnstore.vn" className="underline hover:text-black transition-colors">
            support@bnstore.vn
          </a>
        </p>
      )}
    </div>
  );
}

export default function CheckoutResultPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Đang tải...</div>}>
      <ResultContent />
    </Suspense>
  );
}
