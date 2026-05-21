"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { getWishlist, removeWishlist } from "@/lib/api";
import { useCart } from "@/features/cart/cart-context";
import { useAuth } from "@/features/auth/auth-context";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type WishlistItem = {
  productId: number;
  product?: { id: number; name: string; price: number; imageUrl?: string };
};

export default function WishlistPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { addItem } = useCart();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loadingWishlist, setLoadingWishlist] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/wishlist");
    }
  }, [isLoading, isAuthenticated, router]);

  const load = useCallback(async () => {
    try {
      const data = await getWishlist<WishlistItem[]>();
      setItems(data ?? []);
    } catch {
      toast.error("Không tải được danh sách yêu thích.");
    } finally {
      setLoadingWishlist(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void load();
    }
  }, [isAuthenticated, load]);

  const handleRemove = async (productId: number, name: string) => {
    try {
      await removeWishlist(productId);
      setItems((prev) => prev.filter((x) => x.productId !== productId));
      toast.success(`Đã xoá ${name} khỏi danh sách yêu thích`);
    } catch {
      toast.error("Không xoá được sản phẩm. Thử lại sau.");
    }
  };

  const handleAddToCart = (item: WishlistItem) => {
    if (!item.product) return;
    addItem({
      productId: item.product.id,
      name: item.product.name,
      imageUrl: item.product.imageUrl,
      price: item.product.price,
    });
    toast.success(`Đã thêm ${item.product.name} vào giỏ hàng`);
  };

  if (isLoading) return <div className="max-w-[1280px] mx-auto px-6 py-20 text-center">Đang kiểm tra đăng nhập...</div>;
  if (!isAuthenticated) return null;

  return (
    <div className="max-w-[1280px] mx-auto px-5 lg:px-6 py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-widest uppercase">YÊU THÍCH</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} sản phẩm</p>
        </div>
        <Link
          href="/products"
          className="border border-black text-black px-4 py-2 text-xs font-semibold tracking-widest uppercase hover:bg-black hover:text-white transition-colors"
        >
          Tiếp tục mua sắm
        </Link>
      </div>

      {loadingWishlist ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] bg-gray-200 mb-3" />
              <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="border border-dashed border-gray-200 py-20 text-center">
          <p className="text-lg font-black tracking-wider uppercase mb-3">Danh sách yêu thích trống</p>
          <p className="text-sm text-gray-500 mb-6">Hãy thêm sản phẩm bạn yêu thích để lưu lại nhé.</p>
          <Link
            href="/products"
            className="inline-block bg-black text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-gray-800"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((item) => {
            const p = item.product;
            const pid = p?.id || item.productId;
            const name = p?.name || `#${item.productId}`;
            return (
              <article key={item.productId} className="group relative">
                {/* Remove button */}
                <button
                  onClick={() => handleRemove(item.productId, name)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Xoá khỏi yêu thích"
                >
                  ♥
                </button>

                <Link href={`/products/${pid}`} className="block">
                  <div className="aspect-[4/5] bg-[#f5f5f5] overflow-hidden mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p?.imageUrl || "/placeholder-product.jpg"}
                      alt={name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h2 className="text-[14px] font-semibold text-black mb-1 truncate">{name}</h2>
                  {p?.price !== undefined && (
                    <p className="text-[14px] font-bold text-black">{p.price.toLocaleString("vi-VN")}đ</p>
                  )}
                </Link>

                <button
                  onClick={() => handleAddToCart(item)}
                  disabled={!p}
                  className="mt-2 w-full border border-black text-black text-xs uppercase tracking-wider py-2 hover:bg-black hover:text-white transition-colors disabled:opacity-40"
                >
                  Thêm vào giỏ
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
