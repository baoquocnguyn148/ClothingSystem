"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/features/auth/auth-context";
import { CartProvider } from "@/features/cart/cart-context";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AdminShell } from "@/components/layout/admin-shell";
import { Toaster } from "react-hot-toast";

export function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <AuthProvider>
      <CartProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000, style: { borderRadius: '2px', background: '#000', color: '#fff', fontSize: '14px' } }} />
        {isAdmin ? (
          <AdminShell>{children}</AdminShell>
        ) : (
          <>
            <AnnouncementBar />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </>
        )}
      </CartProvider>
    </AuthProvider>
  );
}
