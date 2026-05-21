"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { useCart } from "@/features/cart/cart-context";

export default function CartPage() {
  const { items, total, updateQty, removeItem, clear, getLineId } = useCart();

  const removeLine = (lineId: string, name: string) => {
    removeItem(lineId);
    toast.success(`Đã xoá ${name} khỏi giỏ hàng.`);
  };

  const clearCart = () => {
    clear();
    toast.success("Đã xoá toàn bộ giỏ hàng.");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-12 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-[0.12em]">Giỏ hàng</h1>
          <p className="mt-1 text-sm text-slate-500">{items.length} sản phẩm</p>
        </div>
        <Link
          href="/products"
          className="border border-black px-4 py-2 text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-black hover:text-white"
        >
          Tiếp tục mua sắm
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="border border-slate-200 py-20 text-center">
          <p className="mb-3 text-lg font-black uppercase tracking-[0.08em]">Giỏ hàng trống</p>
          <p className="mb-6 text-sm text-slate-500">Hãy thêm sản phẩm vào giỏ để bắt đầu thanh toán.</p>
          <Link
            href="/products"
            className="inline-block bg-black px-8 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-slate-800"
          >
            Xem sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          <div className="border border-slate-200 bg-white">
            {items.map((item) => {
              const lineId = getLineId(item);
              return (
                <div key={lineId} className="flex flex-col gap-4 border-b border-slate-100 p-4 last:border-b-0 sm:flex-row sm:items-center">
                  <div className="h-24 w-20 flex-shrink-0 bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl || "/placeholder-product.jpg"} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-bold text-black">{item.name}</h2>
                    {(item.color || item.size) && (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {[item.color, item.size].filter(Boolean).join(" / ")}
                      </p>
                    )}
                    <p className="mt-2 text-sm font-black">{item.price.toLocaleString("vi-VN")} đ</p>
                  </div>
                  <div className="flex w-fit items-center border border-slate-200">
                    <button
                      aria-label="Giảm số lượng"
                      onClick={() => updateQty(lineId, item.quantity - 1)}
                      className="h-9 w-9 text-lg transition-colors hover:bg-slate-100"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      aria-label="Tăng số lượng"
                      onClick={() => updateQty(lineId, item.quantity + 1)}
                      className="h-9 w-9 text-lg transition-colors hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                  <div className="w-28 flex-shrink-0 text-left sm:text-right">
                    <p className="text-sm font-black">{(item.price * item.quantity).toLocaleString("vi-VN")} đ</p>
                  </div>
                  <button
                    aria-label={`Xoá ${item.name}`}
                    onClick={() => removeLine(lineId, item.name)}
                    className="flex h-9 w-9 items-center justify-center text-slate-400 transition-colors hover:text-rose-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="h-fit border border-slate-200 bg-white p-6">
            <h2 className="mb-5 text-sm font-black uppercase tracking-widest">Tổng đơn hàng</h2>
            <div className="mb-3 flex justify-between text-sm text-slate-600">
              <span>Tạm tính</span>
              <span className="font-bold">{total.toLocaleString("vi-VN")} đ</span>
            </div>
            <div className="mb-5 flex justify-between text-sm text-slate-600">
              <span>Phí vận chuyển</span>
              <span className="font-bold">0 đ</span>
            </div>
            <div className="mb-6 flex justify-between border-t border-slate-200 pt-4">
              <span className="text-sm font-black uppercase tracking-[0.08em]">Tổng cộng</span>
              <span className="text-lg font-black">{total.toLocaleString("vi-VN")} đ</span>
            </div>
            <Link
              href="/checkout"
              className="block w-full bg-black py-4 text-center text-sm font-black uppercase tracking-[0.12em] text-white transition-colors hover:bg-slate-800"
            >
              Thanh toán
            </Link>
            <button onClick={clearCart} className="mt-3 block w-full text-center text-xs font-semibold text-slate-400 transition-colors hover:text-slate-700">
              Xoá toàn bộ giỏ hàng
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
