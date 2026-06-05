"use client";

import { logoutUserAction } from "@/actions/user/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type NavItem = {
  label: string;
  href: string;
};

type SiteHeaderNavProps = {
  items: NavItem[];
  siteName: string;
  logoUrl?: string;
  showLoginButton: boolean;
  showSignupButton: boolean;
  user: { name: string; email: string } | null;
};

function NavLink({
  href,
  label,
  onClick,
  className,
}: {
  href: string;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/"
      ? pathname === "/"
      : href.startsWith("/#")
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/60 hover:text-foreground",
        isActive ? "text-primary" : "text-muted-foreground",
        className,
      )}
    >
      {label}
    </Link>
  );
}

export function SiteHeaderNav({
  items,
  siteName,
  logoUrl,
  showLoginButton,
  showSignupButton,
  user,
}: SiteHeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  const authLinks = user ? (
    <>
      <Link
        href="/dashboard"
        className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
      >
        Dashboard
      </Link>
      <Link
        href="/dashboard/favorites"
        className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
      >
        Favorites
      </Link>
      <Link
        href="/dashboard#account"
        className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
      >
        Settings
      </Link>
      <form action={logoutUserAction} className="hidden sm:block">
        <Button type="submit" variant="outline" size="sm" className="h-9">
          Logout
        </Button>
      </form>
    </>
  ) : (
    <>
      {showLoginButton ? (
        <Link
          href="/login"
          className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
        >
          Login
        </Link>
      ) : null}
      {showSignupButton ? (
        <Link
          href="/register"
          className="btn-primary-gradient hidden h-9 items-center rounded-lg px-4 text-sm font-medium text-primary-foreground sm:inline-flex"
        >
          Sign Up
        </Link>
      ) : null}
    </>
  );

  return (
    <>
      <div className="flex h-14 items-center justify-between gap-4 sm:h-16">
        <Logo siteName={siteName} logoUrl={logoUrl} />

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main navigation"
        >
          {items.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 md:flex">
            {authLinks}
            <ThemeToggle />
          </div>

          <ThemeToggle className="md:hidden" />

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Close menu overlay"
              className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobile}
            />

            <motion.div
              id="mobile-nav-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="fixed inset-y-0 right-0 z-50 flex w-[min(100%,20rem)] flex-col border-l border-border/60 bg-background/95 p-6 shadow-premium-lg backdrop-blur-xl md:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  Menu
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close menu"
                  onClick={closeMobile}
                >
                  <X className="size-5" aria-hidden="true" />
                </Button>
              </div>

              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {items.map((item) => (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    onClick={closeMobile}
                    className="px-0 py-3 text-base"
                  />
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-3 border-t border-border/60 pt-6">
                {user ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Signed in as{" "}
                      <span className="font-medium text-foreground">
                        {user.name}
                      </span>
                    </p>
                    <Link
                      href="/dashboard"
                      onClick={closeMobile}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-background text-sm font-medium transition-colors hover:bg-muted"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/favorites"
                      onClick={closeMobile}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-background text-sm font-medium transition-colors hover:bg-muted"
                    >
                      Favorites
                    </Link>
                    <Link
                      href="/dashboard#account"
                      onClick={closeMobile}
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-background text-sm font-medium transition-colors hover:bg-muted"
                    >
                      Settings
                    </Link>
                    <form action={logoutUserAction}>
                      <Button
                        type="submit"
                        className="btn-primary-gradient h-11 w-full border-0"
                      >
                        Logout
                      </Button>
                    </form>
                  </>
                ) : (
                  <>
                    {showLoginButton ? (
                      <Link
                        href="/login"
                        onClick={closeMobile}
                        className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-background text-sm font-medium transition-colors hover:bg-muted"
                      >
                        Login
                      </Link>
                    ) : null}
                    {showSignupButton ? (
                      <Link
                        href="/register"
                        onClick={closeMobile}
                        className="btn-primary-gradient inline-flex h-11 w-full items-center justify-center rounded-lg text-sm font-medium text-primary-foreground"
                      >
                        Sign Up
                      </Link>
                    ) : null}
                  </>
                )}
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
