import { FavoritesList } from "@/components/dashboard/favorites-list";
import { Container } from "@/components/layout/container";
import { GradientBackground } from "@/components/layout/gradient-background";
import { SiteHeader } from "@/components/layout/site-header";
import { getUserFavorites } from "@/lib/favorites/store";
import { requireUserSession } from "@/lib/user-auth/session";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Favorites",
  robots: { index: false, follow: false },
};

export default async function FavoritesPage() {
  const session = await requireUserSession();
  const { items } = await getUserFavorites(session.userId!);

  return (
    <GradientBackground>
      <SiteHeader />

      <main className="flex-1 py-10 sm:py-14">
        <Container className="space-y-8">
          <div className="space-y-2">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              ← Back to Dashboard
            </Link>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Favorites
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Your favorite tracks
            </h1>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              {items.length === 0
                ? "Tracks you save from the downloader will appear here."
                : `${items.length} saved track${items.length === 1 ? "" : "s"}.`}
            </p>
          </div>

          <FavoritesList items={items} />
        </Container>
      </main>
    </GradientBackground>
  );
}
