"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCatalogProducts } from "@/lib/api";

type Product = { id: number; name: string; price: number; imageUrl?: string };

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const products = await getCatalogProducts<Product[]>();
        setFeatured((products ?? []).slice(0, 8));
      } catch {
        // silently ignore - show static placeholders
      }
    };
    void load();
  }, []);

  return (
    <div className="w-full">
      {/* ─── Hero Section ──────────────────────────────────────────── */}
      <section
        className="relative w-full h-[92vh] min-h-[500px] overflow-hidden flex flex-col justify-end items-center pb-16 text-white text-center"
        style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 70%, #533483 100%)" }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="relative z-10 flex flex-col items-center">
          <p className="text-[14px] font-medium tracking-[0.25em] uppercase text-white/80 mb-5">
            NEW COLLECTION 2026
          </p>
          <h1 className="font-black tracking-widest uppercase text-white mb-8"
            style={{ fontSize: "clamp(2.5rem,6vw,5rem)" }}>
            DREAMERS ONLY
          </h1>
          <Link
            href="/products"
            className="inline-block bg-white text-black px-11 py-4 text-[13px] font-semibold tracking-[0.15em] uppercase transition-transform hover:-translate-y-0.5"
          >
            XEM SẢN PHẨM
          </Link>
        </div>
      </section>

      {/* ─── Category Banners ──────────────────────────────────────── */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "ÁO", slug: "tops", gradient: "from-slate-900 via-slate-700 to-slate-500" },
            { label: "QUẦN", slug: "pants", gradient: "from-stone-900 via-stone-700 to-stone-500" },
            { label: "PHỤ KIỆN", slug: "accessories", gradient: "from-zinc-900 via-zinc-700 to-zinc-500" },
          ].map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?cat=${cat.slug}`}
              className={`group relative h-[500px] flex items-end p-10 overflow-hidden bg-gradient-to-br ${cat.gradient} rounded-sm`}
            >
              <div className="relative z-10">
                <h2 className="text-white text-3xl font-black tracking-wider mb-4">{cat.label}</h2>
                <span className="inline-block text-white border-b-2 border-white pb-1 text-xs font-bold tracking-[0.15em] uppercase transition-all group-hover:pl-2">
                  XEM NGAY
                </span>
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
            </Link>
          ))}
        </div>
      </div>

      {/* ─── Featured Products ─────────────────────────────────────── */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-8 pb-24">
        <h2 className="text-2xl font-black tracking-widest uppercase mb-10 text-center">Sản phẩm nổi bật</h2>
        {featured.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] bg-gray-200 mb-3" />
                <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`} className="group">
                <div className="aspect-[4/5] bg-[#f5f5f5] overflow-hidden mb-3 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.imageUrl || "/placeholder-product.jpg"}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-[14px] font-semibold text-black mb-1 truncate">{product.name}</h3>
                <p className="text-[14px] font-bold text-black">{product.price?.toLocaleString("vi-VN")}đ</p>
              </Link>
            ))}
          </div>
        )}
        <div className="text-center mt-10">
          <Link
            href="/products"
            className="inline-block border border-black text-black px-8 py-3 text-[13px] font-semibold tracking-wider uppercase hover:bg-black hover:text-white transition-colors"
          >
            XEM TẤT CẢ
          </Link>
        </div>
      </section>

      {/* ─── Brand Statement ──────────────────────────────────────── */}
      <section className="bg-black text-white py-20 text-center px-6">
        <p className="text-[11px] tracking-[0.35em] uppercase text-white/60 mb-4">Thương hiệu</p>
        <h2 className="font-black tracking-widest uppercase text-3xl md:text-5xl mb-6">BN STORE</h2>
        <p className="text-white/70 text-sm max-w-md mx-auto leading-7">
          Không chỉ là thời trang, đây là lối sống. Dành cho những người dám mơ.
        </p>
      </section>
    </div>
  );
}
