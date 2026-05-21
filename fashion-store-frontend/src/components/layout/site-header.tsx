"use client";

import Link from "next/link";
import { useState, useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { useCart } from "@/features/cart/cart-context";

const NAV_LINKS = [
  { href: "/", label: "TRANG CHỦ" },
  { href: "/products", label: "SẢN PHẨM" },
  { href: "/search", label: "TÌM KIẾM" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuth();
  const { items } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = (user?.roles ?? []).some((r) =>
    r.toLowerCase().includes("admin")
  );

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Prevent body scroll when drawer open
  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", drawerOpen);
    return () => document.body.classList.remove("overflow-hidden");
  }, [drawerOpen]);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
      }
    },
    [searchQuery]
  );

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* ─── Header ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="grid items-center px-5 py-4"
          style={{ gridTemplateColumns: "1fr auto 1fr" }}>

          {/* Left: Hamburger */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở menu"
              className="flex flex-col gap-[5px] p-2 -ml-2"
            >
              <span className="block w-[22px] h-[2px] bg-black" />
              <span className="block w-[22px] h-[2px] bg-black" />
              <span className="block w-[22px] h-[2px] bg-black" />
            </button>
          </div>

          {/* Center: Logo */}
          <div className="text-center text-[20px] font-black tracking-widest uppercase whitespace-nowrap">
            <Link href="/">
              <span className="mr-1">★★★</span>BN STORE
            </Link>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center justify-end gap-4">
            {/* Search toggle (desktop) */}
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Tìm kiếm"
              className="hidden md:flex p-2 items-center justify-center hover:text-gray-600 transition-colors relative z-50 cursor-pointer"
            >
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            {/* Auth */}
            {isAuthenticated ? (
              <>
                <Link href="/account" className="hidden md:flex p-2 items-center justify-center hover:text-gray-600 transition-colors relative z-50 cursor-pointer" aria-label="Tài khoản">
                  <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="hidden md:flex text-xs font-bold uppercase tracking-wider p-2 hover:text-gray-600 transition-colors relative z-50">
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <Link href="/login" className="hidden md:flex p-2 items-center justify-center hover:text-gray-600 transition-colors relative z-50 cursor-pointer" aria-label="Đăng nhập">
                <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </Link>
            )}

            {/* Wishlist */}
            {isAuthenticated && (
              <Link href="/wishlist" className="hidden md:flex p-2 items-center justify-center hover:text-gray-600 transition-colors relative z-50 cursor-pointer" aria-label="Yêu thích">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart" className="flex p-2 items-center justify-center hover:text-gray-600 transition-colors relative z-50 cursor-pointer" aria-label="Giỏ hàng">
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Bar (expandable) */}
        {searchOpen && (
          <form onSubmit={handleSearch} className="border-t border-gray-100 px-5 py-3 flex gap-2">
            <input
              autoFocus
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm sản phẩm..."
              className="flex-1 border border-gray-300 px-4 py-2 text-sm outline-none focus:border-black"
            />
            <button
              type="submit"
              className="bg-black text-white px-4 py-2 text-sm font-semibold uppercase tracking-wider"
            >
              Tìm
            </button>
            <button type="button" onClick={() => setSearchOpen(false)} className="px-2 text-gray-400 hover:text-black">
              ✕
            </button>
          </form>
        )}
      </header>

      {/* ─── Mobile Drawer Overlay ────────────────────────────────── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[1999] bg-black/50"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* ─── Mobile Nav Drawer ────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 z-[2000] h-full w-[310px] bg-white shadow-xl flex flex-col transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <span className="text-[15px] font-bold tracking-wider uppercase">MENU</span>
          <button onClick={() => setDrawerOpen(false)} className="p-2 text-xl">✕</button>
        </div>

        {/* Search in drawer */}
        <form onSubmit={handleSearch} className="px-4 py-3 border-b border-gray-100">
          <div className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm sản phẩm..."
              className="flex-1 border border-gray-200 px-3 py-2 text-sm outline-none focus:border-black rounded-full"
            />
            <button type="submit" className="border border-gray-200 rounded-full px-3 py-2 text-sm">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
        </form>

        <ul className="flex-1 overflow-y-auto">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="border-b border-gray-50">
              <Link
                href={link.href}
                className="flex items-center justify-between px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] hover:bg-gray-50"
              >
                {link.label}
                <span className="text-gray-300">›</span>
              </Link>
            </li>
          ))}

          {isAuthenticated ? (
            <>
              <li className="border-b border-gray-50">
                <Link href="/account" className="flex items-center justify-between px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] hover:bg-gray-50">
                  TÀI KHOẢN <span className="text-gray-300">›</span>
                </Link>
              </li>
              <li className="border-b border-gray-50">
                <Link href="/wishlist" className="flex items-center justify-between px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] hover:bg-gray-50">
                  YÊU THÍCH <span className="text-gray-300">›</span>
                </Link>
              </li>
              {isAdmin && (
                <li className="border-b border-gray-50">
                  <Link href="/admin" className="flex items-center justify-between px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] text-gray-500 hover:bg-gray-50">
                    QUẢN TRỊ VIÊN <span className="text-gray-300">›</span>
                  </Link>
                </li>
              )}
              <li>
                <button
                  onClick={() => { void logout(); setDrawerOpen(false); }}
                  className="w-full text-left px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] hover:bg-gray-50 border-b border-gray-50"
                >
                  ĐĂNG XUẤT
                </button>
              </li>
            </>
          ) : (
            <li className="border-b border-gray-50">
              <Link href="/login" className="flex items-center justify-between px-6 py-[18px] text-[14px] font-semibold uppercase tracking-[0.02em] hover:bg-gray-50">
                ĐĂNG NHẬP <span className="text-gray-300">›</span>
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
