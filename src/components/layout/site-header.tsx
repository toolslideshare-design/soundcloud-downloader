import { getBranding } from "@/lib/cms/branding";
import { getHeader } from "@/lib/cms/navigation";
import { getOptionalUserSession } from "@/lib/user-auth/session";
import { Container } from "./container";
import { SiteHeaderNav } from "./site-header-nav";

export async function SiteHeader() {
  const [header, branding, session] = await Promise.all([
    getHeader(),
    getBranding(),
    getOptionalUserSession(),
  ]);

  const user =
    session?.isLoggedIn && session.name && session.email
      ? { name: session.name, email: session.email }
      : null;

  return (
    <header className="sticky top-0 z-50 glass-header">
      <Container>
        <SiteHeaderNav
          items={header.links}
          siteName={branding.logoText}
          logoUrl={branding.headerLogo || undefined}
          showLoginButton={header.showLoginButton}
          showSignupButton={header.showSignupButton}
          user={user}
        />
      </Container>
    </header>
  );
}
