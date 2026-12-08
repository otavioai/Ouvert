"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { defaultLocale, getDictionary, navigation } from "@/content/i18n";
import { normalizePath } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = normalizePath(usePathname() || "/");
  const [pending, setPending] = useState<string | null>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    queueMicrotask(() => setPending(null));
  }, [pathname]);
  const copy = getDictionary(defaultLocale);
  const items = navigation(copy);

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:h-[4.5rem] sm:px-8">
        <Link
          href="/"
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
            const here = pending ?? pathname;
            const current =
              item.href === "/"
                ? here === "/"
                : here === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                onClick={() => setPending(item.href)}
                className={cn(
                  "px-2.5 py-2 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase transition-colors duration-150 hover:text-foreground",
                  current && "border-b border-signal text-signal"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <p className="ml-4 hidden items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-signal uppercase xl:flex">
          <span className="live-dot" aria-hidden="true" />
          Sistema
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
              {items.map((item) => {
                const here = pending ?? pathname;
                const current =
                  item.href === "/"
                    ? here === "/"
                    : here === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setPending(item.href);
                      closeMenu();
                    }}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center justify-between border-b border-border px-2 font-mono text-[12px] tracking-[0.14em] text-muted-foreground uppercase last:border-b-0",
                      current && "text-foreground"
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="text-steel">{item.index}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </details>
      </div>
    </header>
  );
}
