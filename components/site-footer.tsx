"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandLogo } from "@/components/brand-logo";
import { Container } from "@/components/container";
import { footerNavigation, getDictionary } from "@/content/i18n";
import { site } from "@/content/site";
import { normalizePath } from "@/lib/format";
import { localeFromPath } from "@/lib/i18n-path";
import { track } from "@/lib/track";

export function SiteFooter() {
  const locale = localeFromPath(normalizePath(usePathname() || "/"));
  const copy = getDictionary(locale);
  const items = footerNavigation(copy, locale);

  return (
    <footer className="border-t border-border">
      <Container className="grid gap-12 py-14 sm:py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <BrandLogo variant="wordmark-white" className="h-10 w-auto" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {copy.footer.note}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">{site.base}</p>
        </div>
        <nav className="lg:col-span-4" aria-label={copy.a11y.footerNav}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => {
                    if (item.cta) track("conversation_start", { from: "footer" });
                  }}
                  className="inline-flex min-h-11 items-center font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase transition-colors duration-150 hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="lg:col-span-3 lg:text-right">
          <p className="kicker text-steel">{copy.common.email}</p>
          <a
            href={`mailto:${site.email}`}
            className="mt-3 inline-flex text-sm break-all text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
          >
            {site.email}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-sm text-muted-foreground underline decoration-foreground/25 underline-offset-4 hover:text-foreground hover:decoration-foreground"
          >
            {site.linkedinLabel}
          </a>
        </div>
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-2 py-4 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {copy.footer.rights}
          </p>
          <p>{site.person}</p>
        </Container>
      </div>
    </footer>
  );
}
