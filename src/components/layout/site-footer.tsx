import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import type { FooterData } from "@/lib/cms";
import { cn } from "@/lib/utils";
import Link from "next/link";

type SiteFooterProps = {
  footer: FooterData;
  siteName: string;
  logoUrl?: string;
  className?: string;
};

export function SiteFooter({ footer, siteName, logoUrl, className }: SiteFooterProps) {
  return (
    <footer
      className={cn("border-t border-border/60 bg-background-footer", className)}
    >
      <Container className="py-14 sm:py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
          <div className="space-y-4">
            <Logo siteName={siteName} logoUrl={logoUrl} />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {footer.description}
            </p>
            {footer.showSocialLinks && footer.socialLinks.length > 0 ? (
              <nav aria-label="Social links" className="flex flex-wrap gap-3">
                {footer.socialLinks.map((link) => (
                  <Link
                    key={`${link.label}-${link.href}`}
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
                    {...(link.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>

          {footer.columns.length > 0 ? (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-6">
              {footer.columns.map((column) => (
                <FooterColumn
                  key={column.title}
                  title={column.title}
                  links={column.links}
                />
              ))}
            </div>
          ) : null}
        </div>

        {footer.showCopyright ? (
          <div className="mt-12 border-t border-border/50 pt-8">
            <p className="text-sm text-muted-foreground">{footer.copyright}</p>
          </div>
        ) : null}
      </Container>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground">
        {title}
      </h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
