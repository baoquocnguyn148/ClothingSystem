"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Heart, ShoppingBag, Truck, RefreshCw } from "lucide-react";
import { getCatalogProduct } from "@/lib/api";
import { useCart } from "@/features/cart/cart-context";

type Sku = {
  id: number;
  color?: string | null;
  size?: string | null;
  stock?: number;
  priceOverride?: number | null;
  sellingPrice?: number;
  isActive?: boolean;
};

type ProductDetail = {
  id: number;
  name: string;
  description?: string;
  price: number;
  stock?: number;
  imageUrl?: string;
  images?: { imageUrl: string; displayOrder?: number }[];
  skus?: Sku[];
  category?: { name: string; slug?: string };
};

function FallbackImg({ alt }: { alt: string }) {
  return (
    <div className="h-full w-full bg-slate-100 flex flex-col items-center justify-center">
      <span className="text-[13px] font-black tracking-[0.25em] text-slate-300 uppercase">BN STORE</span>
      <span className="text-[10px] tracking-widest text-slate-200 uppercase mt-1">{alt.slice(0, 16)}</span>
    </div>
  );
}

function GImg({ src, alt, cls = "" }: { src: string; alt: string; cls?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <FallbackImg alt={alt} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`h-full w-full object-cover ${cls}`} onError={() => setFailed(true)} />
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ slugOrId: string }>();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    const id = Number(params.slugOrId);
    if (!Number.isFinite(id)) { setError("Mã sản phẩm không hợp lệ."); setLoading(false); return; }
    getCatalogProduct<ProductDetail>(id)
      .then((data) => { setProduct(data); setActiveImg(data.imageUrl ?? ""); })
      .catch(() => setError("Không tải được sản phẩm."))
      .finally(() => setLoading(false));
  }, [params.slugOrId]);

  const skus = useMemo(() => (product?.skus ?? []).filter((s) => s.isActive !== false), [product?.skus]);
  const colors = useMemo(() => [...new Set(skus.map((s) => s.color).filter(Boolean))] as string[], [skus]);
  const sizes = useMemo(() => [...new Set(skus.map((s) => s.size).filter(Boolean))] as string[], [skus]);
  const activeSku = skus.find((s) => (!selectedColor || s.color === selectedColor) && (!selectedSize || s.size === selectedSize));
  const displayPrice = activeSku?.priceOverride ?? activeSku?.sellingPrice ?? product?.price ?? 0;
  const stockInfo = activeSku?.stock ?? product?.stock ?? 0;
  const canAddToCart = Boolean(product && (skus.length === 0 || ((!colors.length || selectedColor) && (!sizes.length || selectedSize))) && stockInfo > 0);

  const allImages = useMemo(() => {
    if (!product) return [];
    return [product.imageUrl, ...(product.images?.map((i) => i.imageUrl) ?? [])].filter(Boolean) as string[];
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;
    if (!canAddToCart) { toast.error("Vui lòng chọn đầy đủ màu sắc và kích cỡ còn hàng."); return; }
    addItem({ productId: product.id, productSkuId: activeSku?.id ?? null, name: product.name, imageUrl: activeImg || product.imageUrl, price: displayPrice, color: activeSku?.color ?? selectedColor, size: activeSku?.size ?? selectedSize }, quantity);
    toast.success(`✓ Đã thêm ${quantity} × ${product.name} vào giỏ hàng`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:px-8">
        <div className="animate-pulse grid grid-cols-1 gap-8 lg:grid-cols-[80px_1fr_440px]">
          <div className="flex gap-2 lg:flex-col">
            {[1,2,3].map(i => <div key={i} className="h-[72px] w-[72px] bg-slate-200 flex-shrink-0" />)}
          </div>
          <div className="aspect-[4/5] bg-slate-200" />
          <div className="space-y-5">
            <div className="h-5 w-1/4 bg-slate-200" />
            <div className="h-8 w-3/4 bg-slate-200" />
            <div className="h-7 w-1/3 bg-slate-200" />
            <div className="h-px bg-slate-200" />
            <div className="h-12 bg-slate-200" />
            <div className="h-12 bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-20 text-center">
        <p className="mb-6 text-rose-600 font-semibold">{error || "Không tìm thấy sản phẩm."}</p>
        <Link href="/products" className="inline-block bg-black text-white px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-black transition-colors">Trang chủ</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-black transition-colors">Sản phẩm</Link>
        {product.category && <><span>/</span><span className="text-black">{product.category.name}</span></>}
        <span>/</span>
        <span className="text-black font-semibold truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[80px_1fr_440px]">
        {/* Thumbnail strip */}
        <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-visible">
          {allImages.map((url) => (
            <button
              key={url}
              onClick={() => setActiveImg(url)}
              className={`h-[72px] w-[72px] flex-shrink-0 overflow-hidden border-2 transition-all ${
                activeImg === url ? "border-black" : "border-transparent opacity-50 hover:opacity-100"
              }`}
              aria-label="Chọn ảnh"
            >
              <GImg src={url} alt="" />
            </button>
          ))}
        </div>

        {/* Main image */}
        <div className="relative order-1 aspect-[4/5] overflow-hidden bg-slate-100 lg:order-2">
          <GImg src={activeImg || product.imageUrl || ""} alt={product.name} />
          {stockInfo <= 0 && (
            <div className="absolute left-4 top-4 bg-black px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Hết hàng</div>
          )}
        </div>

        {/* Info panel (sticky) */}
        <div className="order-3 lg:sticky lg:top-24 flex flex-col gap-5">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">
              {product.category?.name ?? "BN Store Premium"}
            </p>
            <h1 className="text-[22px] font-black leading-snug text-black">{product.name}</h1>
          </div>

          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-black text-black">{displayPrice.toLocaleString("vi-VN")} ₫</p>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-yellow-800 mb-1">Voucher của BN Store</p>
            <p className="text-xs text-yellow-600">Giảm thêm 10% cho đơn hàng từ 1.000.000₫</p>
          </div>

          <div className="h-px bg-slate-100" />

          {/* Colors */}
          {colors.length > 0 && (
            <section>
              <div className="mb-3 text-[12px] font-bold uppercase tracking-wider text-slate-500">
                Màu sắc: <strong className="text-black">{selectedColor ?? "Chọn màu"}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const hasStock = skus.some((s) => s.color === color && (s.stock ?? 0) > 0);
                  return (
                    <button key={color} disabled={!hasStock}
                      onClick={() => { setSelectedColor(color); setSelectedSize(null); }}
                      className={`min-h-10 border px-4 text-xs font-bold uppercase tracking-wider transition-all ${
                        selectedColor === color ? "border-black bg-black text-white" : "border-slate-200 hover:border-black"
                      } ${!hasStock ? "cursor-not-allowed opacity-30" : ""}`}
                    >{color}</button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Sizes */}
          {sizes.length > 0 && (
            <section>
              <div className="mb-3 text-[12px] font-bold uppercase tracking-wider text-slate-500">Kích cỡ</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const sku = skus.find((s) => s.size === size && (!selectedColor || s.color === selectedColor));
                  const hasStock = sku ? (sku.stock ?? 0) > 0 : true;
                  return (
                    <button key={size} disabled={!hasStock} onClick={() => setSelectedSize(size)}
                      className={`h-10 min-w-[52px] border px-3 text-[13px] font-bold transition-all ${
                        selectedSize === size ? "border-black bg-black text-white" : "border-slate-200 hover:border-black"
                      } ${!hasStock ? "cursor-not-allowed opacity-30 line-through" : ""}`}
                    >{size}</button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Quantity */}
          <section className="flex items-center gap-4">
            <span className="text-[12px] font-bold uppercase tracking-wider text-slate-500">Số lượng</span>
            <div className="flex items-center border border-slate-200">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-10 w-10 hover:bg-slate-100 transition-colors" aria-label="Giảm">−</button>
              <span className="w-12 text-center font-black text-sm">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="h-10 w-10 hover:bg-slate-100 transition-colors" aria-label="Tăng">+</button>
            </div>
            {stockInfo > 0 && stockInfo <= 5 && <span className="text-xs font-semibold text-rose-600">Còn {stockInfo} sản phẩm</span>}
          </section>

          {/* CTA */}
          <div className="grid grid-cols-1 gap-3">
            <button onClick={handleAddToCart} disabled={!canAddToCart}
              className="flex items-center justify-center gap-2 bg-black text-white py-4 text-[13px] font-black uppercase tracking-wider hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={16} />
              {stockInfo <= 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
            </button>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/checkout"
                onClick={(e) => { if (!canAddToCart) { e.preventDefault(); toast.error("Vui lòng chọn đầy đủ màu sắc và kích cỡ."); return; } handleAddToCart(); }}
                className="flex h-11 items-center justify-center border border-black text-[12px] font-black uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
              >Mua ngay</Link>
              <button className="flex h-11 items-center justify-center border border-slate-200 text-[12px] font-bold uppercase tracking-wider hover:border-black transition-colors gap-1.5 text-slate-600">
                <Heart size={14} />Yêu thích
              </button>
            </div>
          </div>

          {/* Policies */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <Truck size={14} className="flex-shrink-0" />
              <span>Miễn phí vận chuyển cho đơn từ 500.000đ</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <RefreshCw size={14} className="flex-shrink-0" />
              <span>Đổi trả trong 7 ngày nếu lỗi sản xuất</span>
            </div>
          </div>

          {/* Description */}
          <div className="border-t border-slate-100">
            <details className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-black uppercase tracking-wider">
                Mô tả sản phẩm
                <span className="text-slate-400 transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <div className="mt-3 text-sm leading-7 text-slate-600">
                {product.description || "Sản phẩm thời trang cao cấp dành cho phong cách tối giản, hiện đại."}
              </div>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
