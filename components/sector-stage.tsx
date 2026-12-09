"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { Sector } from "@/content/mapa";

export function SectorStage({
  sectors,
  label,
}: {
  sectors: readonly Sector[];
  label: string;
}) {
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const touchY = useRef<number | null>(null);
  const indexRef = useRef(0);
  const current = sectors[active] ?? sectors[0];

  function go(next: number) {
    if (next < 0 || next >= sectors.length) return;
    indexRef.current = next;
    setActive(next);
  }

  function step(direction: number) {
    go(indexRef.current + direction);
  }

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 16) return;
      const next = indexRef.current + (event.deltaY > 0 ? 1 : -1);
      if (next < 0 || next >= sectors.length) return;
      event.preventDefault();
      indexRef.current = next;
      setActive(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [sectors.length]);

  if (!current) return null;

  return (
    <div
      ref={stage}
      className="mt-10 grid overflow-hidden border border-border lg:grid-cols-12"
      onTouchStart={(event) => {
        touchY.current = event.changedTouches[0]?.clientY ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchY.current == null) return;
        const delta = touchY.current - (event.changedTouches[0]?.clientY ?? touchY.current);
        if (Math.abs(delta) > 40) step(delta > 0 ? 1 : -1);
        touchY.current = null;
      }}
    >
      <div
        className="flex gap-2 overflow-x-auto border-b border-border p-3 lg:col-span-4 lg:flex-col lg:overflow-visible lg:border-r lg:border-b-0 lg:p-4"
        role="tablist"
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") return;
          event.preventDefault();
          const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
          go((indexRef.current + delta + sectors.length) % sectors.length);
        }}
      >
        {sectors.map((sector, index) => {
          const selected = index === active;
          return (
            <button
              key={sector.id}
              type="button"
              role="tab"
              id={`sector-tab-${sector.id}`}
              aria-selected={selected}
              aria-controls={`sector-panel-${sector.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => go(index)}
              className={`min-h-11 shrink-0 px-3 text-left font-mono text-[12px] tracking-[0.14em] uppercase transition-colors duration-300 ${
                selected
                  ? "bg-signal text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {sector.title}
            </button>
          );
        })}
      </div>
      <div className="relative min-h-[22rem] lg:col-span-8 lg:min-h-[32rem]">
        {sectors.map((sector, index) => (
          <Image
            key={sector.id}
            src={sector.image.trim() || "/visuals/sector-agro.jpg"}
            alt={index === active ? sector.imageAlt : ""}
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            className={`object-cover transition-opacity duration-500 motion-reduce:transition-none ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/20" />
        <div
          className="relative flex h-full flex-col justify-end p-5 sm:p-8"
          role="tabpanel"
          id={`sector-panel-${current.id}`}
          aria-labelledby={`sector-tab-${current.id}`}
        >
          <h3 className="type-display text-4xl sm:text-5xl">{current.title}</h3>
          {current.question ? (
            <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground">
              <span className="kicker mr-2 text-signal">{label}</span>
              {current.question}
            </p>
          ) : null}
          <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground">{current.text}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {current.points.map((point) => (
              <li
                key={point}
                className="border border-signal/50 px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-signal uppercase"
              >
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
