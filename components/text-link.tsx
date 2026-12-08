import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function TextLink({
  href,
  children,
  className,
  tone = "ghost",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  tone?: "solid" | "ghost";
}) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const classNames = cn(
    "inline-flex min-h-11 items-center gap-3 px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors duration-150",
    tone === "solid"
      ? "border border-signal bg-signal text-background hover:bg-foreground hover:text-background"
      : "border border-foreground/25 text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
    className
  );

  if (external) {
    return (
      <a href={href} className={classNames}>
        {children}
        <span aria-hidden="true">→</span>
      </a>
    );
  }

  return (
    <Link href={href} className={classNames}>
      {children}
      <span aria-hidden="true">→</span>
    </Link>
  );
}
