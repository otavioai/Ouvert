"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { getDictionary, locales, navigation, type Locale } from "@/content/i18n";
import { normalizePath } from "@/lib/format";
import { localeFromPath, stripLocale } from "@/lib/i18n-path";
import { hrefFor, requestHref, siblingHref } from "@/lib/routes";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const codes: Record<Locale, string> = { pt: "PT", en: "EN", es: "ES", fr: "FR" };

export function SiteHeader() {
  const pathname = normalizePath(usePathname() || "/");
  const locale = localeFromPath(pathname);
  const [pending, setPending] = useState<string | null>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    queueMicrotask(() => setPending(null));
  }, [pathname]);
  const copy = getDictionary(locale);
  const items = navigation(copy, locale);

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  const here = stripLocale(pending ?? pathname);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:h-[4.5rem] sm:px-8">
        <Link
          href={hrefFor("home", locale)}
          className="shrink-0"
          aria-label={copy.a11y.logo}
          onClick={closeMenu}
        >
          <BrandLogo
            variant="wordmark-white"
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        <nav
          className="ml-auto hidden items-center gap-0.5 xl:flex"
          aria-label={copy.a11y.mainNav}
        >
          {items.map((item) => {
            const target = stripLocale(item.href.split("?")[0] ?? item.href);
            const current = target === "/" ? here === "/" : here === target;
            return (
              <Link
                key={item.href}
                href={item.href}
                hrefLang={locale === "pt" ? "pt-BR" : locale}
                aria-current={current ? "page" : undefined}
                onClick={() => {
                  setPending(item.href);
                  if (item.cta) track("conversation_start", { from: "nav" });
                }}
                className={cn(
                  "px-2.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors duration-150",
                  item.cta
                    ? "ml-2 border border-signal bg-signal text-background hover:bg-foreground"
                    : "text-muted-foreground hover:text-foreground",
                  current && !item.cta && "border-b border-signal text-signal"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={requestHref(locale)}
            onClick={() => track("conversation_start", { from: "nav" })}
            className="ml-2 inline-flex min-h-11 items-center border border-signal bg-signal px-3 font-mono text-[11px] tracking-[0.12em] text-background uppercase hover:bg-foreground"
          >
            {copy.nav.request}
          </Link>
        </nav>

        <LanguageSwitch pathname={pathname} locale={locale} label={copy.a11y.language} />

        <p className="ml-2 hidden items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-signal uppercase xl:flex">
          <span className="live-dot" aria-hidden="true" />
          {copy.common.system}
        </p>

        <details ref={menuRef} className="group ml-auto xl:hidden">
          <summary
            className="flex size-11 cursor-pointer list-none items-center justify-center text-foreground [&::-webkit-details-marker]:hidden"
            aria-label={copy.a11y.openMenu}
          >
            <Menu className="size-5 group-open:hidden" />
            <X className="hidden size-5 group-open:block" />
          </summary>
          <nav
            className="absolute inset-x-0 top-full z-50 border-b border-border bg-background"
            aria-label={copy.a11y.mobileNav}
          >
            <div className="mx-auto flex max-w-6xl flex-col px-3 py-2 sm:px-6">
              <LanguageSwitch pathname={pathname} locale={locale} label={copy.a11y.language} compact />
              {items.map((item) => {
                const target = stripLocale(item.href.split("?")[0] ?? item.href);
                const current = target === "/" ? here === "/" : here === target;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setPending(item.href);
                      if (item.cta) track("conversation_start", { from: "nav" });
                      closeMenu();
                    }}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center justify-between border-b border-border px-2 font-mono text-[12px] tracking-[0.14em] uppercase last:border-b-0",
                      item.cta ? "text-signal" : "text-muted-foreground",
                      current && "text-foreground"
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="text-steel">{item.index}</span>
                  </Link>
                );
              })}
              <Link
                href={requestHref(locale)}
                onClick={() => {
                  track("conversation_start", { from: "nav" });
                  closeMenu();
                }}
                className="flex min-h-11 items-center px-2 font-mono text-[12px] tracking-[0.14em] text-signal uppercase"
              >
                {copy.nav.request}
              </Link>
            </div>
          </nav>
        </details>
      </div>
    </header>
  );
}

function LanguageSwitch({
  pathname,
  locale,
  label,
  compact,
}: {
  pathname: string;
  locale: Locale;
  label: string;
  compact?: boolean;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex items-center gap-1 font-mono text-[11px] tracking-[0.14em]",
        compact ? "px-2 py-3 xl:hidden" : "hidden xl:flex"
      )}
    >
      {locales.map((code, index) => (
        <span key={code} className="flex items-center gap-1">
          {index > 0 ? <span className="text-foreground/30">·</span> : null}
          <Link
            href={siblingHref(pathname, code)}
            hrefLang={code === "pt" ? "pt-BR" : code}
            aria-current={code === locale ? "true" : undefined}
            className={cn(
              "uppercase",
              code === locale ? "text-signal" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {codes[code]}
          </Link>
        </span>
      ))}
    </nav>
  );
}
