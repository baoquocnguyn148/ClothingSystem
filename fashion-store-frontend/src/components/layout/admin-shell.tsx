"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  CreditCard,
  FolderTree,
  Gauge,
  LogOut,
  Megaphone,
  Package,
  ReceiptText,
  RotateCcw,
  ShoppingCart,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";

const adminLinks = [
  { href: "/admin", label: "Dashboard", Icon: Gauge },
  { href: "/admin/products", label: "Products", Icon: Package },
  { href: "/admin/categories", label: "Categories", Icon: FolderTree },
  { href: "/admin/orders", label: "Orders", Icon: ReceiptText },
  { href: "/admin/inventory", label: "Inventory", Icon: Boxes },
  { href: "/admin/procurement", label: "Procurement", Icon: ShoppingCart },
  { href: "/admin/suppliers", label: "Suppliers", Icon: Building2 },
  { href: "/admin/returns", label: "Returns", Icon: RotateCcw },
  { href: "/admin/payments", label: "Payments", Icon: CreditCard },
  { href: "/admin/customers", label: "Customers", Icon: Users },
  { href: "/admin/crm", label: "CRM Insights", Icon: Megaphone },
  { href: "/admin/promotions", label: "Promotions", Icon: Megaphone },
  { href: "/admin/hr", label: "HRM", Icon: UserCog },
  { href: "/admin/payroll", label: "Payroll", Icon: ClipboardList },
  { href: "/admin/kpi", label: "KPI Reviews", Icon: BarChart3 },
  { href: "/admin/audit", label: "Audit Logs", Icon: ShieldCheck },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user, isLoading } = useAuth();
  const isAdmin = (user?.roles ?? []).some((role) => {
    const normalized = role.toLowerCase();
    return normalized.includes("admin") || normalized === "staff";
  });

  useEffect(() => {
    if (!isLoading && !isAdmin) router.replace("/");
  }, [isAdmin, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="h-10 w-10 animate-spin border-2 border-slate-300 border-t-slate-950" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-slate-800 bg-slate-950 text-white lg:flex">
        <div className="border-b border-slate-800 px-5 py-6">
          <Link href="/admin" className="block text-lg font-black uppercase tracking-widest">
            BN Admin
          </Link>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            Control Panel
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-2 text-[10px] font-black uppercase tracking-widest text-slate-600">Menu</p>
          <ul className="space-y-1">
            {adminLinks.map(({ href, label, Icon }) => {
              const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active ? "bg-white text-slate-950" : "text-slate-400 hover:bg-slate-900 hover:text-white"
                    }`}
                  >
                    <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-800 px-5 py-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center bg-white text-xs font-black text-slate-950">
              {(user?.fullName || user?.email || "A").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user?.fullName || user?.email}</p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {(user?.roles ?? []).join(", ") || "Admin"}
              </p>
            </div>
          </div>
          <button
            onClick={() => void logout()}
            className="flex w-full items-center justify-center gap-2 border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
          >
            <LogOut size={16} aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="min-h-screen p-5 lg:ml-[260px] lg:p-8">{children}</main>
    </div>
  );
}
