"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getCatalogCategories, getCatalogProducts } from "@/lib/api";
import { useCart } from "@/features/cart/cart-context";
import toast from "react-hot-toast";

type Product = {
  id: number;
  name: string;
  price: number;
  imageUrl?: string;
  categoryId?: number;
};

type Category = { id: number; name: string };

// ─── Skeleton card ────────────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] bg-slate-200 mb-3" />
      <div className="h-4 bg-slate-200 w-3/4 mb-2" />
      <div className="h-4 bg-slate-200 w-1/2 mb-3" />
      <div className="h-9 bg-slate-200 w-full" />
    </div>
  );
}

// ─── Fallback Image ────────────────────────────────────────────────────────────
function ProductImage({ src, alt }: { src?: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src || "");
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setImgSrc(src || "");
    setFailed(!src);
  }, [src]);

  if (failed) {
    return (
      <div className="h-full w-full bg-slate-100 flex flex-col items-center justify-center gap-2">
        <span className="text-[11px] font-black tracking-[0.2em] text-slate-300 uppercase">BN STORE</span>
        <span className="text-[9px] tracking-widest text-slate-200 uppercase">{alt.slice(0, 20)}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      onError={() => setFailed(true)}
    />
  );
}

// ─── Price Slider ────────────────────────────────────────────────────────────
function PriceRangeSlider({
  min, max, value, onChange,
}: {
  min: number; max: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
}) {
  const rangeRef = useRef<HTMLDivElement>(null);

  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div className="pt-1 pb-2">
      <div className="flex justify-between text-[11px] text-slate-500 mb-3">
        <span>{value[0].toLocaleString("vi-VN")}đ</span>
        <span>{value[1].toLocaleString("vi-VN")}đ</span>
      </div>
      <div ref={rangeRef} className="relative h-1 bg-slate-200 rounded">
        <div
          className="absolute h-full bg-black rounded"
          style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }}
        />
        <input
          type="range" min={min} max={max} step={50000}
          value={value[0]}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v <= value[1]) onChange([v, value[1]]);
          }}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-1"
          style={{ zIndex: value[0] === value[1] ? 5 : undefined }}
        />
        <input
          type="range" min={min} max={max} step={50000}
          value={value[1]}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (v >= value[0]) onChange([value[0], v]);
          }}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-1"
        />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000000]);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">("default");
  const [error, setError] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    const load = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          getCatalogProducts<Product[]>(),
          getCatalogCategories<Category[]>(),
        ]);
        const prods = productRes ?? [];
        setProducts(prods);
        setCategories(categoryRes ?? []);
        if (prods.length > 0) {
          const prices = prods.map((p) => p.price).filter(Boolean);
          const maxP = Math.ceil(Math.max(...prices) / 100000) * 100000;
          setPriceRange([0, maxP || 5000000]);
        }
      } catch {
        setError("Không tải được danh sách sản phẩm.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const maxPrice = useMemo(() => {
    if (products.length === 0) return 5000000;
    return Math.ceil(Math.max(...products.map((p) => p.price)) / 100000) * 100000;
  }, [products]);

  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      if (selectedCategory && product.categoryId !== selectedCategory) return false;
      if (query && !product.name.toLowerCase().includes(query.toLowerCase())) return false;
      if (product.price < priceRange[0] || product.price > priceRange[1]) return false;
      return true;
    });
    if (sortBy === "price_asc") result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") result = [...result].sort((a, b) => b.price - a.price);
    return result;
  }, [products, query, selectedCategory, priceRange, sortBy]);

  return (
    <section className="max-w-7xl mx-auto px-5 lg:px-8 py-6">
      {/* Header */}
      <header className="mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-widest uppercase">Sản phẩm</h1>
          <p className="text-sm text-slate-500">
            {loading ? "Đang tải..." : `${filtered.length} sản phẩm`}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Search */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-widest mb-2 text-slate-500">
              Tìm kiếm
            </label>
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tên sản phẩm..."
                className="w-full border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-black transition-colors pr-8"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-black text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-widest mb-2 text-slate-500">
              Sắp xếp
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-black bg-white cursor-pointer"
            >
              <option value="default">Mặc định</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest mb-3 text-slate-500">
              Danh mục
            </p>
            <ul className="space-y-1">
              <li>
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`block w-full text-left text-sm py-1.5 transition-colors ${
                    selectedCategory === null
                      ? "font-black text-black"
                      : "text-slate-500 hover:text-black"
                  }`}
                >
                  Tất cả
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() =>
                      setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                    }
                    className={`block w-full text-left text-sm py-1.5 transition-colors ${
                      selectedCategory === cat.id
                        ? "font-black text-black"
                        : "text-slate-500 hover:text-black"
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Price Range */}
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest mb-3 text-slate-500">
              Khoảng giá
            </p>
            <PriceRangeSlider
              min={0}
              max={maxPrice}
              value={priceRange}
              onChange={setPriceRange}
            />
            <button
              onClick={() => setPriceRange([0, maxPrice])}
              className="mt-2 text-[11px] text-slate-400 hover:text-black transition-colors underline"
            >
              Đặt lại
            </button>
          </div>

          {/* Reset all */}
          {(selectedCategory || query || priceRange[0] > 0) && (
            <button
              onClick={() => {
                setSelectedCategory(null);
                setQuery("");
                setPriceRange([0, maxPrice]);
                setSortBy("default");
              }}
              className="w-full border border-black py-2 text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </aside>

        {/* Product Grid */}
        <div>
          {error && (
            <div className="mb-6 border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-slate-200 py-20 text-center">
              <p className="text-sm font-black uppercase tracking-widest mb-3">Không tìm thấy sản phẩm</p>
              <p className="text-sm text-slate-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {filtered.map((product) => (
                <article key={product.id} className="group relative border border-transparent hover:border-slate-100 p-1.5 transition-all duration-300 rounded-sm hover:shadow-sm">
                  {/* Image Block */}
                  <Link href={`/products/${product.id}`} className="block">
                    <div className="aspect-[4/5] bg-slate-50 overflow-hidden mb-2 relative rounded-sm">
                      <ProductImage src={product.imageUrl} alt={product.name} />
                      {/* Hover overlay with quick-add */}
                      <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            addItem({
                              productId: product.id,
                              name: product.name,
                              imageUrl: product.imageUrl,
                              price: product.price,
                            });
                            toast.success(`Đã thêm "${product.name}" vào giỏ hàng`);
                          }}
                          className="w-full bg-black text-white py-3 text-[11px] font-black uppercase tracking-[0.15em] hover:bg-slate-800 transition-colors"
                        >
                          + Thêm vào giỏ
                        </button>
                      </div>
                    </div>
                  </Link>

                  {/* Info */}
                  <Link href={`/products/${product.id}`} className="px-1 block">
                    <h3 className="text-[12px] font-medium text-slate-700 mb-1 truncate leading-snug group-hover:text-black transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-[13px] font-bold text-black">
                      {product.price?.toLocaleString("vi-VN")}đ
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
