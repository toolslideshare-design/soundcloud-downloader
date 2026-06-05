import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  siteName: string;
  logoUrl?: string;
  className?: string;
  showText?: boolean;
};

export function Logo({ siteName, logoUrl, className, showText = true }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      aria-label={siteName}
    >
      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary/25 bg-primary/[0.08] transition-all duration-200 group-hover:border-primary/40 group-hover:bg-primary/[0.12]">
        {logoUrl ? (
          logoUrl.endsWith(".svg") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt=""
              className="size-5 object-contain"
              aria-hidden="true"
            />
          ) : (
            <Image
              src={logoUrl}
              alt=""
              fill
              className="object-contain p-1.5"
              sizes="36px"
              aria-hidden
              unoptimized={logoUrl.endsWith(".ico")}
            />
          )
        ) : (
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-5 text-primary"
            fill="currentColor"
          >
            <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm-1.2 12.6V8.4L16.8 12 10.8 15.6z" />
          </svg>
        )}
      </span>
      {showText ? (
        <span className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
          {siteName}
        </span>
      ) : null}
    </Link>
  );
}
