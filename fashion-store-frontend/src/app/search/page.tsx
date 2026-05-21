"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getCatalogProducts } from "@/lib/api";
import { useCart } from "@/features/cart/cart-context";
import toast from "react-hot-toast";

type Product = { id: number; name: string; price: number; imageUrl?: string };

export default function SearchPage() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState(urlQuery);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    getCatalogProducts<Product[]>()
      .then((res) => setProducts(res ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      query.trim()
        ? products.filter((x) => x.name.toLowerCase().includes(query.toLowerCase()))
        : products,
    [products, query]
  );

  return (
    <div className="max-w-[1280px] mx-auto px-5 lg:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-widest uppercase">TÌM KIẾM</h1>
        {query && (
          <p className="text-sm text-gray-500 mt-2">
            {filtered.length} kết quả cho &quot;<strong>{query}</strong>&quot;
          </p>
        )}
      </div>

      {/* Search bar */}
      <div className="flex gap-3 mb-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm sản phẩm..."
          className="flex-1 border border-gray-300 px-4 py-3 text-sm focus:border-black outline-none rounded-sm"
          autoFocus
        />
        <button
          onClick={() => setQuery("")}
          className="border border-gray-300 px-4 py-3 text-sm text-gray-500 hover:text-black hover:border-black transition-colors rounded-sm"
        >
          Xoá
        </button>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] bg-gray-200 mb-3" />
              <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="py-20 text-center border border-dashed border-gray-200">
          <p className="text-lg font-black tracking-wider uppercase mb-2">Không tìm thấy sản phẩm</p>
          <p className="text-sm text-gray-500 mb-6">Thử từ khoá khác hoặc khám phá toàn bộ sản phẩm.</p>
          <Link
            href="/products"
            className="inline-block bg-black text-white px-8 py-3 text-xs font-bold tracking-widest uppercase hover:bg-gray-800"
          >
            Xem tất cả sản phẩm
          </Link>
        </div>
      )}

      {/* Results grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <article key={product.id} className="group">
              <Link href={`/products/${product.id}`} className="block">
                <div className="aspect-[4/5] bg-[#f5f5f5] overflow-hidden mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.imageUrl || "/placeholder-product.jpg"}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h2 className="text-[14px] font-semibold text-black mb-1 truncate">{product.name}</h2>
                <p className="text-[14px] font-bold text-black">{product.price?.toLocaleString("vi-VN")}đ</p>
              </Link>
              <button
                onClick={() => {
                  addItem({ productId: product.id, name: product.name, imageUrl: product.imageUrl, price: product.price });
                  toast.success(`Đã thêm ${product.name} vào giỏ hàng`);
                }}
                className="mt-2 w-full border border-black text-black text-xs uppercase tracking-wider py-2 hover:bg-black hover:text-white transition-colors"
              >
                Thêm vào giỏ
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
