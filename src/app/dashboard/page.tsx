import { logoutUserAction } from "@/actions/user/auth";
import { Container } from "@/components/layout/container";
import { GradientBackground } from "@/components/layout/gradient-background";
import { SiteHeader } from "@/components/layout/site-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { getDashboardStats } from "@/lib/dashboard/stats";
import { requireUserSession } from "@/lib/user-auth/session";
import { cn } from "@/lib/utils";
import { Download, Heart, Settings } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

function formatJoinDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function DashboardPage() {
  const session = await requireUserSession();
  const { user, downloadsCount, favoritesCount } = await getDashboardStats(
    session.userId!,
  );

  if (!user) {
    notFound();
  }

  return (
    <GradientBackground>
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <Container className="space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Dashboard
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Welcome back, {user.name}
              </h1>
              <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
                Your personal hub for downloads, favorites, and account
                settings.
              </p>
            </div>

            <form action={logoutUserAction}>
              <Button type="submit" variant="outline" className="h-10">
                Logout
              </Button>
            </form>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <article className="glass-card group rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mb-6 flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.08]">
                  <Download className="size-5 text-primary" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">
                  Downloads
                </h2>
                <p className="text-sm text-muted-foreground">
                  Tracks you&apos;ve saved
                </p>
              </div>

              {downloadsCount === 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-muted-foreground">
                    No downloads yet
                  </p>
                  <Link
                    href="/"
                    className={cn(buttonVariants({ size: "sm" }), "h-9 px-4")}
                  >
                    Download Your First Track
                  </Link>
                </div>
              ) : (
                <p className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
                  {downloadsCount}
                </p>
              )}
            </article>

            <article className="glass-card group rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mb-6 flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.08]">
                  <Heart className="size-5 text-primary" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">
                  Favorite Tracks
                </h2>
                <p className="text-sm text-muted-foreground">
                  Saved to your library
                </p>
              </div>

              {favoritesCount === 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm text-muted-foreground">
                    No favorites yet
                  </p>
                  <Link
                    href="/"
                    className={cn(buttonVariants({ size: "sm" }), "h-9 px-4")}
                  >
                    Browse Music
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  <p className="text-2xl font-semibold tracking-tight text-foreground">
                    {favoritesCount}
                  </p>
                  <Link
                    href="/dashboard/favorites"
                    className={cn(buttonVariants({ size: "sm" }), "h-9 px-4")}
                  >
                    View Favorites
                  </Link>
                </div>
              )}
            </article>

            <article
              id="account"
              className="glass-card group scroll-mt-24 rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="mb-6 flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.08]">
                  <Settings className="size-5 text-primary" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">
                  Account
                </h2>
                <p className="text-sm text-muted-foreground">
                  Your profile details
                </p>
              </div>

              <dl className="mt-6 space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="font-medium text-foreground">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="font-medium text-foreground">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Join Date</dt>
                  <dd className="font-medium text-foreground">
                    {formatJoinDate(user.createdAt)}
                  </dd>
                </div>
              </dl>
            </article>
          </div>
        </Container>
      </main>
    </GradientBackground>
  );
}
