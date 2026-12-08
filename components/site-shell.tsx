"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { normalizePath } from "@/lib/format";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = normalizePath(usePathname() || "/");
  if (pathname === "/admin") {
    return (
      <main id="conteudo" className="flex flex-1 flex-col">
        {children}
      </main>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="conteudo" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
