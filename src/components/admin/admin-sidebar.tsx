"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Image,
  Code,
  FileText,
  HelpCircle,
  Home,
  LayoutDashboard,
  Menu,
  PanelBottom,
  PanelTop,
  Search,
  Settings,
  Plug,
  Key,
  Palette,
  Scale,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/home", label: "Homepage", icon: Home },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/media", label: "Media", icon: Image },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/branding", label: "Branding", icon: Palette },
  { href: "/admin/legal", label: "Legal Pages", icon: Scale },
  { href: "/admin/api-providers", label: "API Providers", icon: Plug },
  { href: "/admin/api-keys", label: "API Keys", icon: Key },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/header", label: "Header", icon: PanelTop },
  { href: "/admin/footer", label: "Footer", icon: PanelBottom },
  { href: "/admin/code", label: "Code Manager", icon: Code },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="size-4" />
      </Button>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 cursor-pointer bg-black/60 lg:hidden"
          aria-label="Close menu overlay"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-border bg-card transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        aria-label="Admin navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
          <Link
            href="/admin"
            className="admin-sidebar-link rounded-md text-sm font-semibold tracking-tight transition-colors hover:text-primary"
          >
            SC Admin
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="size-4" />
          </Button>
        </div>

        <nav
          className="admin-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-3"
          aria-label="Admin menu"
        >
          {navItems.map((item) => {
            const { href, label, icon: Icon } = item;
            const exact = "exact" in item && item.exact;
            const active = exact
              ? pathname === href
              : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "admin-sidebar-link flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-border p-3">
          <Link
            href="/"
            target="_blank"
            className="admin-sidebar-link flex items-center justify-center rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:bg-muted/30 hover:text-foreground"
          >
            View site →
          </Link>
        </div>
      </aside>
    </>
  );
}
